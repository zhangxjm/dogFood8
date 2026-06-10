package com.satellite.monitor.common.utils;

import cn.hutool.crypto.SecureUtil;
import cn.hutool.crypto.symmetric.AES;
import cn.hutool.crypto.symmetric.SymmetricAlgorithm;

import java.nio.charset.StandardCharsets;

public class AESUtil {

    private static final String DEFAULT_KEY = "SatelliteMonitorAESKey2024!";

    private static final AES AES_INSTANCE;

    static {
        byte[] keyBytes = SecureUtil.generateKey(SymmetricAlgorithm.AES.getValue(), DEFAULT_KEY.getBytes(StandardCharsets.UTF_8)).getEncoded();
        AES_INSTANCE = SecureUtil.aes(keyBytes);
    }

    private AESUtil() {
    }

    public static String encrypt(String content) {
        if (content == null) {
            return null;
        }
        return AES_INSTANCE.encryptHex(content);
    }

    public static String encrypt(String content, String key) {
        if (content == null || key == null) {
            return null;
        }
        byte[] keyBytes = SecureUtil.generateKey(SymmetricAlgorithm.AES.getValue(), key.getBytes(StandardCharsets.UTF_8)).getEncoded();
        AES aes = SecureUtil.aes(keyBytes);
        return aes.encryptHex(content);
    }

    public static String decrypt(String content) {
        if (content == null) {
            return null;
        }
        return AES_INSTANCE.decryptStr(content);
    }

    public static String decrypt(String content, String key) {
        if (content == null || key == null) {
            return null;
        }
        byte[] keyBytes = SecureUtil.generateKey(SymmetricAlgorithm.AES.getValue(), key.getBytes(StandardCharsets.UTF_8)).getEncoded();
        AES aes = SecureUtil.aes(keyBytes);
        return aes.decryptStr(content);
    }
}
