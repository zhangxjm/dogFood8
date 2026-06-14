module.exports = {
  devServer: {
    port: 8088,
    open: false,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  },
  productionSourceMap: false,
  outputDir: 'dist',
  assetsDir: 'static'
}
