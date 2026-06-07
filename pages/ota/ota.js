const bleManager = require('../../utils/ble.js')

Page({
  data: {
    fileInfo: {},
    upgrading: false,
    progress: 0,
    statusText: '',
    resultStatus: ''
  },

  selectFile() {
    wx.chooseMessageFile({
      count: 1,
      type: 'file',
      extension: ['bin'],
      success: (res) => {
        const file = res.tempFiles[0]
        this.setData({
          fileInfo: {
            name: file.name,
            size: this.formatSize(file.size),
            path: file.path
          },
          resultStatus: ''
        })
      }
    })
  },

  clearFile() {
    this.setData({
      fileInfo: {},
      resultStatus: ''
    })
  },

  formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  },

  async startUpgrade() {
    if (!this.data.fileInfo.path) {
      wx.showToast({
        title: '请先选择固件文件',
        icon: 'none'
      })
      return
    }

    this.setData({
      upgrading: true,
      progress: 0,
      statusText: '准备升级...',
      resultStatus: ''
    })

    try {
      await this.simulateUpgrade()
    } catch (err) {
      console.error('升级失败', err)
      this.setData({
        upgrading: false,
        resultStatus: 'fail'
      })
    }
  },

  async simulateUpgrade() {
    const totalSteps = 10
    for (let i = 1; i <= totalSteps; i++) {
      await new Promise(resolve => setTimeout(resolve, 500))
      const progress = Math.round((i / totalSteps) * 100)
      let statusText = ''
      if (progress < 30) statusText = '正在传输数据...'
      else if (progress < 60) statusText = '正在校验固件...'
      else if (progress < 90) statusText = '正在写入固件...'
      else statusText = '正在重启设备...'
      
      this.setData({ progress, statusText })
    }
    
    this.setData({
      upgrading: false,
      resultStatus: 'success'
    })
    wx.showToast({
      title: '升级成功',
      icon: 'success'
    })
  }
})
