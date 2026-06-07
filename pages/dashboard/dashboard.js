const bleManager = require('../../utils/ble.js')
const app = getApp()

Page({
  data: {
    updateTime: '--',
    data: {
      temperature: '--',
      humidity: '--',
      battery: '--',
      rssi: '--',
      uptime: '--'
    },
    history: []
  },

  onLoad() {
    this.initData()
    this.startRefresh()
    this.listenData()
  },

  onUnload() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer)
    }
  },

  initData() {
    const now = new Date()
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
    
    this.setData({
      updateTime: timeStr,
      data: {
        temperature: 25,
        humidity: 60,
        battery: 85,
        rssi: -65,
        uptime: '2天3小时'
      },
      history: this.generateHistory()
    })
  },

  generateHistory() {
    const history = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const time = new Date(now - i * 10 * 60 * 1000)
      history.push({
        time: `${time.getHours().toString().padStart(2, '0')}:${time.getMinutes().toString().padStart(2, '0')}`,
        temperature: 20 + Math.random() * 15
      })
    }
    return history
  },

  startRefresh() {
    this.refreshTimer = setInterval(() => {
      this.refreshData()
    }, 10000)
  },

  listenData() {
    wx.onBLECharacteristicValueChange((res) => {
      try {
        const data = JSON.parse(bleManager.arrayBuffer2String(res.value))
        this.updateData(data)
      } catch (e) {
        console.error('解析数据失败', e)
      }
    })
  },

  refreshData() {
    wx.showLoading({ title: '刷新中...' })
    
    setTimeout(() => {
      const newTemp = Math.round(20 + Math.random() * 15)
      const newHumidity = Math.round(40 + Math.random() * 40)
      const newBattery = Math.max(0, this.data.data.battery - Math.random() * 2)
      const newRssi = -50 - Math.round(Math.random() * 40)
      
      const now = new Date()
      const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
      
      const newHistory = [...this.data.history.slice(1), {
        time: `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`,
        temperature: newTemp
      }]
      
      this.setData({
        updateTime: timeStr,
        data: {
          ...this.data.data,
          temperature: newTemp,
          humidity: newHumidity,
          battery: Math.round(newBattery),
          rssi: newRssi
        },
        history: newHistory
      })
      
      wx.hideLoading()
      wx.showToast({
        title: '刷新成功',
        icon: 'success',
        duration: 1000
      })
    }, 500)
  },

  updateData(data) {
    const now = new Date()
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
    
    this.setData({
      updateTime: timeStr,
      data: {
        ...this.data.data,
        ...data
      }
    })
  }
})
