package etcdclient

import (
	"log"
	"sync"
	"time"
)

var (
	endpoints []string
	enabled   bool
	mu        sync.RWMutex
	dataStore = make(map[string]string)
)

func Init(eps []string) {
	endpoints = eps
	enabled = false
	log.Printf("ETCD模块已初始化（降级模式，节点注册/发现功能将使用本地存储）")
}

func Close() {
	mu.Lock()
	defer mu.Unlock()
	dataStore = make(map[string]string)
}

func Put(key, value string, ttl ...time.Duration) error {
	mu.Lock()
	defer mu.Unlock()
	dataStore[key] = value
	return nil
}

func Get(key string) (string, error) {
	mu.RLock()
	defer mu.RUnlock()
	return dataStore[key], nil
}

func GetPrefix(prefix string) (map[string]string, error) {
	mu.RLock()
	defer mu.RUnlock()
	result := make(map[string]string)
	for k, v := range dataStore {
		if len(k) >= len(prefix) && k[:len(prefix)] == prefix {
			result[k] = v
		}
	}
	return result, nil
}

func Delete(key string) error {
	mu.Lock()
	defer mu.Unlock()
	delete(dataStore, key)
	return nil
}

func RegisterService(name, addr string, ttl time.Duration) error {
	key := "/services/" + name + "/" + addr
	return Put(key, addr, ttl)
}

func KeepAlive(name, addr string) {
	key := "/services/" + name + "/" + addr
	ticker := time.NewTicker(10 * time.Second)
	defer ticker.Stop()
	for range ticker.C {
		Put(key, addr, 30*time.Second)
	}
}

func IsEnabled() bool {
	return enabled
}

func GetEndpoints() []string {
	return endpoints
}
