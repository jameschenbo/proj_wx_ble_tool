const bleManager = require('../../utils/ble.js')
const app = getApp()

Page({
  data: {
    devices: [],
    isScanning: false
  },

  onLoad() {
    this.init()
  },

  onShow() {
    if (app.globalData.connected) {
      wx.redirectTo({
        url: '/pages/function/function'
      })
    }
  },

  onUnload() {
    bleManager.stopScan()
  },

  async init() {
    try {
      await bleManager.openAdapter()
      wx.onBLEConnectionStateChange((res) => {
        console.log('连接状态变化', res)
        if (!res.connected) {
          app.globalData.connected = false
        }
      })
    } catch (err) {
      console.error('初始化失败', err)
    }
  },

  async toggleScan() {
    if (this.data.isScanning) {
      this.stopScan()
    } else {
      this.startScan()
    }
  },

  startScan() {
    this.setData({ 
      isScanning: true,
      devices: []
    })
    bleManager.startScan((devices) => {
      this.setData({ devices })
    })
  },

  stopScan() {
    this.setData({ isScanning: false })
    bleManager.stopScan()
  },

  async connectDevice(e) {
    const { id, name } = e.currentTarget.dataset
    
    wx.showLoading({ title: '连接中...' })
    
    try {
      await bleManager.connectDevice(id, name)
      wx.hideLoading()
      wx.showToast({
        title: '连接成功',
        icon: 'success'
      })
      setTimeout(() => {
        wx.redirectTo({
          url: '/pages/function/function'
        })
      }, 500)
    } catch (err) {
      wx.hideLoading()
      wx.showToast({
        title: '连接失败',
        icon: 'none'
      })
    }
  },

  getSignalStrength(RSSI) {
    return bleManager.getSignalStrength(RSSI)
  }
})
