const bleManager = require('../../utils/ble.js')
const app = getApp()

Page({
  data: {
    ssid: '',
    password: '',
    showPassword: false,
    configuring: false,
    configStatus: ''
  },

  onSsidInput(e) {
    this.setData({ ssid: e.detail.value })
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value })
  },

  togglePassword() {
    this.setData({ showPassword: !this.data.showPassword })
  },

  async startConfig() {
    if (!this.data.ssid) {
      wx.showToast({
        title: '请输入WiFi名称',
        icon: 'none'
      })
      return
    }

    this.setData({ 
      configuring: true,
      configStatus: '正在发送配网信息...'
    })

    try {
      const configData = JSON.stringify({
        type: 'config',
        ssid: this.data.ssid,
        password: this.data.password
      })
      
      await bleManager.writeData(configData)
      
      this.setData({ configStatus: '正在连接WiFi...' })
      
      setTimeout(() => {
        this.setData({
          configuring: false,
          configStatus: 'success'
        })
        wx.showToast({
          title: '配网成功',
          icon: 'success'
        })
      }, 3000)
      
    } catch (err) {
      console.error('配网失败', err)
      this.setData({
        configuring: false,
        configStatus: 'fail'
      })
    }
  }
})
