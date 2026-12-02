package com.ercan.neonairhockey;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothServerSocket;
import android.bluetooth.BluetoothSocket;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.text.TextUtils;

import androidx.activity.result.ActivityResult;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(
    name = "BluetoothP2P",
    permissions = {
        @Permission(
            strings = {
                Manifest.permission.BLUETOOTH_SCAN,
                Manifest.permission.BLUETOOTH_CONNECT,
                Manifest.permission.BLUETOOTH_ADVERTISE
            },
            alias = "bluetooth31"
        ),
        @Permission(
            strings = {
                Manifest.permission.BLUETOOTH,
                Manifest.permission.BLUETOOTH_ADMIN,
                Manifest.permission.ACCESS_FINE_LOCATION
            },
            alias = "bluetoothLegacy"
        )
    }
)
public class BluetoothP2PPlugin extends Plugin {

    private static final String SERVICE_NAME = "NeonStrikeAirHockey";
    private static final UUID APP_UUID = UUID.fromString("8ce255c0-200a-11e0-ac64-0800200c9a66");

    private BluetoothAdapter adapter;
    private BluetoothServerSocket serverSocket;
    private BluetoothSocket activeSocket;
    private OutputStream outStream;
    private Thread acceptThread;
    private Thread connectThread;
    private Thread readerThread;
    private final ExecutorService writeExecutor = Executors.newSingleThreadExecutor();
    private boolean discoveryRegistered = false;

    private final BroadcastReceiver discoveryReceiver = new BroadcastReceiver() {
        @SuppressLint("MissingPermission")
        @Override
        public void onReceive(Context context, Intent intent) {
            String action = intent.getAction();
            if (BluetoothDevice.ACTION_FOUND.equals(action)) {
                BluetoothDevice device = intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE);
                if (device != null) {
                    JSObject obj = new JSObject();
                    String name = null;
                    try { name = device.getName(); } catch (SecurityException ignored) {}
                    obj.put("name", TextUtils.isEmpty(name) ? "Bluetooth Device" : name);
                    obj.put("address", device.getAddress());
                    obj.put("paired", device.getBondState() == BluetoothDevice.BOND_BONDED);
                    notifyListeners("bt_device_found", obj);
                }
            } else if (BluetoothAdapter.ACTION_DISCOVERY_FINISHED.equals(action)) {
                notifyListeners("bt_discovery_finished", new JSObject());
            }
        }
    };

    private BluetoothAdapter getBtAdapter() {
        if (adapter == null) {
            BluetoothManager mgr = (BluetoothManager) getContext().getSystemService(Context.BLUETOOTH_SERVICE);
            adapter = mgr != null ? mgr.getAdapter() : BluetoothAdapter.getDefaultAdapter();
        }
        return adapter;
    }

    private String getPermAlias() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ? "bluetooth31" : "bluetoothLegacy";
    }

    private boolean hasBtPermissions() {
        return getPermissionState(getPermAlias()) == PermissionState.GRANTED;
    }

    @PluginMethod
    public void ensureReady(PluginCall call) {
        BluetoothAdapter bt = getBtAdapter();
        if (bt == null) {
            call.reject("Bu cihazda Bluetooth desteği yok.");
            return;
        }
        if (!hasBtPermissions()) {
            requestPermissionForAlias(getPermAlias(), call, "permCallback");
            return;
        }
        if (!bt.isEnabled()) {
            Intent enableBt = new Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE);
            startActivityForResult(call, enableBt, "enableCallback");
            return;
        }
        JSObject res = new JSObject();
        res.put("ready", true);
        res.put("name", safeAdapterName(bt));
        call.resolve(res);
    }

    @PermissionCallback
    private void permCallback(PluginCall call) {
        if (!hasBtPermissions()) {
            call.reject("Bluetooth izinleri reddedildi.");
            return;
        }
        BluetoothAdapter bt = getBtAdapter();
        if (bt != null && !bt.isEnabled()) {
            Intent enableBt = new Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE);
            startActivityForResult(call, enableBt, "enableCallback");
            return;
        }
        JSObject res = new JSObject();
        res.put("ready", true);
        res.put("name", safeAdapterName(bt));
        call.resolve(res);
    }

    @ActivityCallback
    private void enableCallback(PluginCall call, ActivityResult result) {
        BluetoothAdapter bt = getBtAdapter();
        if (result.getResultCode() == Activity.RESULT_OK || (bt != null && bt.isEnabled())) {
            JSObject res = new JSObject();
            res.put("ready", true);
            res.put("name", safeAdapterName(bt));
            call.resolve(res);
        } else {
            call.reject("Bluetooth açılmadı.");
        }
    }

    @SuppressLint("MissingPermission")
    private String safeAdapterName(BluetoothAdapter bt) {
        if (bt == null) return "Android";
        try {
            String n = bt.getName();
            return TextUtils.isEmpty(n) ? "Android" : n;
        } catch (Exception e) {
            return "Android";
        }
    }

    @SuppressLint("MissingPermission")
    @PluginMethod
    public void makeDiscoverable(PluginCall call) {
        if (!hasBtPermissions()) {
            call.reject("Bluetooth izni gerekli.");
            return;
        }
        Intent intent = new Intent(BluetoothAdapter.ACTION_REQUEST_DISCOVERABLE);
        intent.putExtra(BluetoothAdapter.EXTRA_DISCOVERABLE_DURATION, 120);
        startActivityForResult(call, intent, "discoverableCallback");
    }

    @ActivityCallback
    private void discoverableCallback(PluginCall call, ActivityResult result) {
        JSObject res = new JSObject();
        res.put("discoverable", result.getResultCode() != Activity.RESULT_CANCELED);
        call.resolve(res);
    }

    @SuppressLint("MissingPermission")
    @PluginMethod
    public void startHost(PluginCall call) {
        BluetoothAdapter bt = getBtAdapter();
        if (bt == null || !bt.isEnabled()) {
            call.reject("Bluetooth açık değil.");
            return;
        }
        if (!hasBtPermissions()) {
            call.reject("Bluetooth izni verilmedi.");
            return;
        }

        closeConnections();

        acceptThread = new Thread(() -> {
            try {
                serverSocket = bt.listenUsingRfcommWithServiceRecord(SERVICE_NAME, APP_UUID);
                JSObject listening = new JSObject();
                listening.put("name", safeAdapterName(bt));
                getActivity().runOnUiThread(() -> call.resolve(listening));

                BluetoothSocket socket = serverSocket.accept();
                if (socket != null) {
                    try { serverSocket.close(); } catch (IOException ignored) {}
                    serverSocket = null;
                    startConnectedSocket(socket, "host");
                }
            } catch (IOException e) {
                if (!Thread.currentThread().isInterrupted()) {
                    JSObject err = new JSObject();
                    err.put("message", e.getMessage());
                    notifyListeners("bt_error", err);
                }
            }
        }, "BT-Accept");
        acceptThread.start();
    }

    @SuppressLint("MissingPermission")
    @PluginMethod
    public void scanDevices(PluginCall call) {
        BluetoothAdapter bt = getBtAdapter();
        if (bt == null || !bt.isEnabled()) {
            call.reject("Bluetooth açık değil.");
            return;
        }
        if (!hasBtPermissions()) {
            call.reject("Bluetooth izni verilmedi.");
            return;
        }

        registerDiscoveryReceiver();
        if (bt.isDiscovering()) bt.cancelDiscovery();

        JSArray pairedArr = new JSArray();
        try {
            Set<BluetoothDevice> bonded = bt.getBondedDevices();
            if (bonded != null) {
                for (BluetoothDevice d : bonded) {
                    JSObject obj = new JSObject();
                    String name = d.getName();
                    obj.put("name", TextUtils.isEmpty(name) ? "Bluetooth Device" : name);
                    obj.put("address", d.getAddress());
                    obj.put("paired", true);
                    pairedArr.put(obj);
                }
            }
        } catch (SecurityException ignored) {}

        bt.startDiscovery();

        JSObject res = new JSObject();
        res.put("paired", pairedArr);
        call.resolve(res);
    }

    @SuppressLint("MissingPermission")
    @PluginMethod
    public void stopScan(PluginCall call) {
        BluetoothAdapter bt = getBtAdapter();
        if (bt != null && hasBtPermissions()) {
            try {
                if (bt.isDiscovering()) bt.cancelDiscovery();
            } catch (Exception ignored) {}
        }
        call.resolve();
    }

    @SuppressLint("MissingPermission")
    @PluginMethod
    public void connectToDevice(PluginCall call) {
        String address = call.getString("address");
        if (TextUtils.isEmpty(address)) {
            call.reject("Cihaz adresi eksik.");
            return;
        }
        BluetoothAdapter bt = getBtAdapter();
        if (bt == null || !bt.isEnabled()) {
            call.reject("Bluetooth açık değil.");
            return;
        }
        if (!hasBtPermissions()) {
            call.reject("Bluetooth izni verilmedi.");
            return;
        }

        closeConnections();

        connectThread = new Thread(() -> {
            try {
                if (bt.isDiscovering()) bt.cancelDiscovery();
                BluetoothDevice device = bt.getRemoteDevice(address);
                BluetoothSocket socket = device.createRfcommSocketToServiceRecord(APP_UUID);
                socket.connect();
                startConnectedSocket(socket, "guest");
                JSObject res = new JSObject();
                res.put("connected", true);
                res.put("address", address);
                getActivity().runOnUiThread(() -> call.resolve(res));
            } catch (IOException e) {
                getActivity().runOnUiThread(() -> call.reject("Bağlantı kurulamadı: Rakibin odası açık mı?"));
            }
        }, "BT-Connect");
        connectThread.start();
    }

    @PluginMethod
    public void send(PluginCall call) {
        String data = call.getString("data");
        if (data == null || outStream == null) {
            call.resolve();
            return;
        }
        final byte[] bytes = (data + "\n").getBytes(StandardCharsets.UTF_8);
        final OutputStream os = outStream;
        writeExecutor.execute(() -> {
            try {
                os.write(bytes);
                os.flush();
            } catch (IOException ignored) {}
        });
        call.resolve();
    }

    @PluginMethod
    public void disconnect(PluginCall call) {
        closeConnections();
        call.resolve();
    }

    @SuppressLint("MissingPermission")
    private void startConnectedSocket(BluetoothSocket socket, String role) {
        activeSocket = socket;
        try {
            outStream = socket.getOutputStream();
        } catch (IOException e) {
            closeConnections();
            return;
        }

        JSObject connEvt = new JSObject();
        connEvt.put("role", role);
        String peerName = "Peer";
        try {
            if (socket.getRemoteDevice() != null && !TextUtils.isEmpty(socket.getRemoteDevice().getName())) {
                peerName = socket.getRemoteDevice().getName();
            }
        } catch (Exception ignored) {}
        connEvt.put("peerName", peerName);
        notifyListeners("bt_connected", connEvt);

        readerThread = new Thread(() -> {
            try {
                BufferedReader reader = new BufferedReader(
                    new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8)
                );
                String line;
                while ((line = reader.readLine()) != null) {
                    JSObject msg = new JSObject();
                    msg.put("data", line);
                    notifyListeners("bt_message", msg);
                }
            } catch (IOException ignored) {
            } finally {
                if (activeSocket == socket) {
                    closeConnections();
                    notifyListeners("bt_disconnected", new JSObject());
                }
            }
        }, "BT-Reader");
        readerThread.start();
    }

    private void closeConnections() {
        if (acceptThread != null) { acceptThread.interrupt(); acceptThread = null; }
        if (connectThread != null) { connectThread.interrupt(); connectThread = null; }
        if (readerThread != null) { readerThread.interrupt(); readerThread = null; }
        if (serverSocket != null) {
            try { serverSocket.close(); } catch (IOException ignored) {}
            serverSocket = null;
        }
        if (activeSocket != null) {
            try { activeSocket.close(); } catch (IOException ignored) {}
            activeSocket = null;
        }
        outStream = null;
    }

    private void registerDiscoveryReceiver() {
        if (discoveryRegistered) return;
        IntentFilter filter = new IntentFilter();
        filter.addAction(BluetoothDevice.ACTION_FOUND);
        filter.addAction(BluetoothAdapter.ACTION_DISCOVERY_FINISHED);
        getContext().registerReceiver(discoveryReceiver, filter);
        discoveryRegistered = true;
    }

    @Override
    protected void handleOnDestroy() {
        closeConnections();
        if (discoveryRegistered) {
            try { getContext().unregisterReceiver(discoveryReceiver); } catch (Exception ignored) {}
            discoveryRegistered = false;
        }
        writeExecutor.shutdownNow();
        super.handleOnDestroy();
    }
}
