package services

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"io"
	"os"
)

var (
	encryptKey []byte
	gcmNonceSize = 12
)

func InitEncrypt(keyStr string) {
	if keyStr == "" {
		keyStr = "default-32-byte-encryption-key-here!!"
	}
	if len(keyStr) < 32 {
		for len(keyStr) < 32 {
			keyStr += keyStr
		}
		keyStr = keyStr[:32]
	}
	hash := sha256.Sum256([]byte(keyStr))
	encryptKey = hash[:]
}

func AESEncryptGCM(plaintext []byte) (string, error) {
	block, err := aes.NewCipher(encryptKey)
	if err != nil {
		return "", err
	}

	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "", err
	}

	nonce := make([]byte, gcmNonceSize)
	if _, err := io.ReadFull(rand.Reader, nonce); err != nil {
		return "", err
	}

	ciphertext := gcm.Seal(nonce, nonce, plaintext, nil)
	return base64.StdEncoding.EncodeToString(ciphertext), nil
}

func AESDecryptGCM(encryptedStr string) ([]byte, error) {
	ciphertext, err := base64.StdEncoding.DecodeString(encryptedStr)
	if err != nil {
		return nil, err
	}

	block, err := aes.NewCipher(encryptKey)
	if err != nil {
		return nil, err
	}

	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, err
	}

	if len(ciphertext) < gcmNonceSize {
		return nil, errors.New("invalid ciphertext")
	}

	nonce, data := ciphertext[:gcmNonceSize], ciphertext[gcmNonceSize:]
	plaintext, err := gcm.Open(nil, nonce, data, nil)
	if err != nil {
		return nil, errors.New("decryption failed")
	}

	return plaintext, nil
}

func HashSHA256(data string) string {
	hash := sha256.Sum256([]byte(data))
	return hex.EncodeToString(hash[:])
}

func EncryptFile(filePath string) (string, error) {
	data, err := os.ReadFile(filePath)
	if err != nil {
		return "", err
	}

	encrypted, err := AESEncryptGCM(data)
	if err != nil {
		return "", err
	}

	encPath := filePath + ".enc"
	err = os.WriteFile(encPath, []byte(encrypted), 0644)
	if err != nil {
		return "", err
	}

	return encPath, nil
}

func DecryptFile(encPath string, outputPath string) error {
	data, err := os.ReadFile(encPath)
	if err != nil {
		return err
	}

	plaintext, err := AESDecryptGCM(string(data))
	if err != nil {
		return err
	}

	return os.WriteFile(outputPath, plaintext, 0644)
}

func EncryptString(data string) (string, error) {
	return AESEncryptGCM([]byte(data))
}

func DecryptString(encryptedStr string) (string, error) {
	data, err := AESDecryptGCM(encryptedStr)
	if err != nil {
		return "", err
	}
	return string(data), nil
}

func HashSHA256Public(data string) string {
	return HashSHA256(data)
}

func GetEncryptKeyInfo() string {
	return string(encryptKey[:16])
}
