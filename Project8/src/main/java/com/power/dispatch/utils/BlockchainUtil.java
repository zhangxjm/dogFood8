package com.power.dispatch.utils;

import cn.hutool.crypto.SecureUtil;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;

@Component
public class BlockchainUtil {

    public String calculateHash(String data) {
        return SecureUtil.sha256(data);
    }

    public String calculateBlockHash(Long id, String commandNo, String commandContent,
                                     Long issuerId, LocalDateTime issueTime, String previousHash) {
        String data = id + "|" + commandNo + "|" + commandContent + "|" + issuerId + "|" + issueTime + "|" + previousHash;
        return calculateHash(data);
    }

    public boolean verifyBlockHash(Long id, String commandNo, String commandContent,
                                   Long issuerId, LocalDateTime issueTime,
                                   String previousHash, String currentHash) {
        String calculatedHash = calculateBlockHash(id, commandNo, commandContent, issuerId, issueTime, previousHash);
        return calculatedHash.equals(currentHash);
    }
}
