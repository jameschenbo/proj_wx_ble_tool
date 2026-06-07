const bleManager = require('../../utils/ble.js')
const app = getApp()

Page({
  data: {
    deviceName: ''
  },

  onLoad() {
    this.checkConnection()
    wx.onBLEConnectionStateChange((res) => {
      if (!res.connected) {
        app.globalData.connected = false
        wx.showToast({
          title: '连接已断开',
          icon: 'none'
        })
        setTimeout(() => {
          wx.redirectTo({
            url: '/pages/index/index'
          })
        }, 1500)
      }
    })
  },

  checkConnection() {
    if (!app.globalData.connected) {
      wx.redirectTo({
        url: '/pages/index/index'
      })
      return
    }
    this.setData({
      deviceName: app.globalData.deviceName
    })
  },

  goToConfig() {
    wx.navigateTo({
      url: '/pages/config/config'
    })
  },

  goToOta() {
    wx.navigateTo({
      url: '/pages/ota/ota'
    })
  },

  goToDashboard() {
    wx.navigateTo({
      url: '/pages/dashboard/dashboard'
    })
  },

  async disconnect() {
    wx.showModal({
      title: '提示',
      content: '确定要断开连接吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await bleManager.disconnect()
            wx.showToast({
              title: '已断开',
              icon: 'success'
            })
            setTimeout(() => {
              wx.redirectTo({
                url: '/pages/index/index'
              })
            }, 500)
          } catch (err) {
            wx.showToast({
              title: '断开失败',
              icon: 'none'
            })
          }
        }
      }
    })
  }
})
