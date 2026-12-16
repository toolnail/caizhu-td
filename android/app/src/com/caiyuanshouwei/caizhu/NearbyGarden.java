package com.caiyuanshouwei.caizhu;

import android.content.res.AssetManager;
import android.os.SystemClock;
import android.webkit.JavascriptInterface;
import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.Semaphore;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * One opt-in local room. The phone serves only the bundled page and the four
 * room operations. Simulation, spending and wave timing stay in Room on the host.
 * Guests are browsers on the same private network, never WebView bridge clients.
 */
public final class NearbyGarden {
    private final AssetManager assets;
    private Host host;

    NearbyGarden(AssetManager assets) { this.assets = assets; }

    @JavascriptInterface public synchronized String open(String code, int version) {
        stop();
        if (code == null || !code.matches("[0-9]{6}") || version <= 0) return "[]";
        try {
            Set<String> preferred = new LinkedHashSet<>(), wired = new LinkedHashSet<>(), other = new LinkedHashSet<>();
            for (NetworkInterface nic : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!nic.isUp() || nic.isLoopback()) continue;
                String name = nic.getName().toLowerCase(Locale.ROOT);
                if (name.matches("^(rmnet|ccmni|pdp|wwan|tun|ppp|ipsec|v4-rmnet).*")) continue;
                boolean wifi = name.matches("^(wlan|wifi|ap|swlan|softap).*");
                boolean cable = name.matches("^(eth|br).*");
                for (InetAddress addr : Collections.list(nic.getInetAddresses())) {
                    if (addr instanceof Inet4Address && addr.isSiteLocalAddress())
                        (wifi ? preferred : cable ? wired : other).add(addr.getHostAddress());
                }
            }
            preferred.addAll(wired);
            preferred.addAll(other);
            if (preferred.isEmpty()) return "[]";
            host = new Host(code, version);
            JSONArray links = new JSONArray();
            for (String ip : preferred)
                links.put("http://" + ip + ":" + host.socket.getLocalPort() + "/");
            new Thread(host::listen, "Garden-invite").start();
            return links.toString();
        } catch (Exception unavailable) {
            stop();
            return "[]";
        }
    }

    @JavascriptInterface public synchronized String collect() {
        return host == null ? "[]" : host.collect();
    }

    @JavascriptInterface public synchronized void publish(String frame) {
        if (host != null && frame != null && frame.length() < 1048576)
            host.publish(frame);
    }

    @JavascriptInterface public synchronized void stop() {
        if (host != null) host.close();
        host = null;
    }

    private final class Host {
        final String code;
        final int version;
        final ServerSocket socket;
        final Semaphore workers = new Semaphore(7);
        final Set<Socket> clients = new HashSet<>();
        final ArrayList<JSONObject> todo = new ArrayList<>();
        private String token = "", last;
        private long released, interval;
        private int count, packet;
        private Socket channel;
        private boolean fresh;
        private volatile boolean done;

        Host(String code, int version) throws IOException {
            this.code = code;
            this.version = version;
            socket = new ServerSocket(0, 6, InetAddress.getByName("0.0.0.0"));
        }

        void listen() {
            try {
                while (!done) {
                    Socket s = socket.accept();
                    InetAddress ip = s.getInetAddress();
                    if ((!ip.isSiteLocalAddress() && !ip.isLoopbackAddress()) || !workers.tryAcquire()) {
                        disconnect(s);
                        continue;
                    }
                    synchronized (this) {
                        if (done) { disconnect(s); workers.release(); break; }
                        clients.add(s);
                    }
                    new Thread(() -> {
                        try {
                            s.setSoTimeout(4000);
                            s.setTcpNoDelay(true);
                            serve(s);
                        } catch (Exception ignored) {
                            // A cancelled page load or an idle client should only close that socket.
                        } finally {
                            disconnect(s);
                            synchronized (Host.this) { clients.remove(s); }
                            workers.release();
                        }
                    }, "Garden-guest").start();
                }
            } catch (IOException ignored) {
                close();
            }
        }

        synchronized String collect() {
            if (done) return "null";
            if (todo.isEmpty()) return "[]";
            String json = new JSONArray(todo).toString();
            todo.clear();
            return json;
        }

        synchronized void publish(String frame) {
            last = frame;
            packet++;
            notifyAll();
        }

        synchronized void close() {
            if (done) return;
            done = true;
            try { socket.close(); } catch (IOException ignored) {}
            for (Socket client : clients) disconnect(client);
            channel = null;
            todo.clear();
            last = null;
            notifyAll();
        }

        // The page is a single offline file: no file names or paths are accepted here.
        void serve(Socket s) throws Exception {
            InputStream in = new BufferedInputStream(s.getInputStream());
            OutputStream out = new BufferedOutputStream(s.getOutputStream());
            String[] request = line(in).split(" ");
            if (request.length != 3) return;
            String method = request[0], target = request[1], origin = "", type = "", site = "";
            int length = 0, total = 0;
            for (;;) {
                String header = line(in);
                if (header.isEmpty()) break;
                total += header.length();
                if (total > 12000) return;
                int sep = header.indexOf(':');
                if (sep <= 0) return;
                String k = header.substring(0, sep).toLowerCase(Locale.ROOT);
                String v = header.substring(sep + 1).trim();
                if (k.equals("content-length")) length = Integer.parseInt(v);
                if (k.equals("content-type")) type = v;
                if (k.equals("origin")) origin = v;
                if (k.equals("host")) site = v;
                if (k.equals("transfer-encoding")) return;
            }
            if (!origin.isEmpty() && !origin.equals("http://" + site)) {
                error(out, 403, "请在同一地址打开游戏");
                return;
            }
            if ("GET".equals(method) && (target.equals("/") || target.equals("/index.html"))) {
                headers(out, 200, "text/html");
                try (InputStream page = assets.open("game/index.html")) {
                    byte[] block = new byte[32768];
                    for (int n; (n = page.read(block)) != -1;) out.write(block, 0, n);
                }
                out.flush();
                return;
            }
            if ("GET".equals(method) && target.startsWith("/room/stream?")) {
                String key = "";
                for (String pair : target.substring(target.indexOf('?') + 1).split("&"))
                    if (pair.startsWith("token=")) key = pair.substring(6);
                stream(s, key, out);
                return;
            }
            if (!"POST".equals(method) || !target.matches("/room/(join|act|leave)")
                    || !type.startsWith("application/json") || length <= 0 || length > 4096) {
                error(out, 404, "没有这个页面");
                return;
            }
            byte[] data = new byte[length];
            for (int offset = 0; offset < length;) {
                int got = in.read(data, offset, length - offset);
                if (got < 0) throw new IOException();
                offset += got;
            }
            String response = operation(target, new JSONObject(new String(data, StandardCharsets.UTF_8)));
            if (response.startsWith("!")) error(out, 409, response.substring(1));
            else {
                headers(out, 200, "application/json");
                write(out, response);
                out.flush();
            }
        }

        synchronized String operation(String target, JSONObject body) throws Exception {
            long now = SystemClock.elapsedRealtime();
            if (now - interval >= 1000) { count = 0; interval = now; }
            if (++count > 36) return "!操作太快了";
            if (body.optInt("v") != version) return "!两端版本不一致";
            if (!code.equals(body.optString("code"))) return "!房间码不对，请重新扫码";
            if (target.equals("/room/join")) {
                if (!token.isEmpty() && (channel != null || now - released < 60000))
                    return "!房间已经有两位守园人";
                token = UUID.randomUUID().toString();
                fresh = true;
                released = now;
                return new JSONObject().put("code", code).put("v", version).put("p", 1)
                        .put("token", token).toString();
            }
            if (token.isEmpty() || !token.equals(body.optString("token"))) return "!位置已失效";
            if (target.equals("/room/leave")) {
                token = "";
                if (channel != null) {
                    disconnect(channel);
                    channel = null;
                    todo.add(new JSONObject().put("leave", true));
                    notifyAll();
                }
            } else if (target.equals("/room/act")) {
                if (channel == null || todo.size() >= 45) return "!请等同伴连接";
                JSONObject cmd = body.optJSONObject("cmd");
                if (cmd != null) todo.add(new JSONObject().put("cmd", cmd));
            }
            return "{}";
        }

        void stream(Socket s, String key, OutputStream out) throws Exception {
            int cursor;
            synchronized (this) {
                if (token.isEmpty() || !token.equals(key)) {
                    error(out, 403, "位置已失效");
                    return;
                }
                if (channel != null) disconnect(channel);
                channel = s;
                cursor = packet;
                todo.add(new JSONObject().put("enter", true).put("fresh", fresh));
                fresh = false;
                notifyAll();
            }
            try {
                headers(out, 200, "text/event-stream");
                write(out, "retry: 1000\n\n");
                out.flush();
                for (;;) {
                    String data;
                    synchronized (this) {
                        if (cursor == packet && channel == s && !done) wait(4500);
                        if (channel != s || done) return;
                        data = cursor == packet ? null : last;
                        cursor = packet;
                    }
                    write(out, data == null ? ": garden\n\n" : "data:" + data + "\n\n");
                    out.flush();
                }
            } finally {
                synchronized (this) {
                    if (channel == s) {
                        released = SystemClock.elapsedRealtime();
                        channel = null;
                        if (!done) todo.add(new JSONObject().put("leave", true));
                    }
                }
            }
        }
    }

    private static String line(InputStream in) throws IOException {
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        while (buf.size() < 4096) {
            int ch = in.read();
            if (ch == -1) throw new IOException();
            if (ch == '\n') return buf.toString("US-ASCII");
            if (ch != '\r') buf.write(ch);
        }
        throw new IOException();
    }

    private static void write(OutputStream out, String s) throws IOException {
        out.write(s.getBytes(StandardCharsets.UTF_8));
    }

    private static void headers(OutputStream out, int code, String type) throws IOException {
        write(out, "HTTP/1.1 " + code + (code == 200 ? " OK" : " Error") +
                "\r\nContent-Type: " + type + "; charset=utf-8\r\nConnection: close\r\n" +
                "Referrer-Policy: no-referrer\r\nCache-Control: no-store\r\n" +
                "X-Frame-Options: DENY\r\nX-Content-Type-Options: nosniff\r\n\r\n");
    }

    private static void error(OutputStream out, int status, String message) throws IOException {
        headers(out, status, "application/json");
        write(out, "{\"error\":" + JSONObject.quote(message) + "}");
        out.flush();
    }

    private static void disconnect(Socket s) {
        try { s.close(); } catch (IOException ignored) {}
    }
}
