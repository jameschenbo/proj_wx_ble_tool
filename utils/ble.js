const app = getApp()

class BLEManager {
  constructor() {
    this.devices = []
    this.isScanning = false
    this.isConnecting = false
  }

  async openAdapter() {
    return new Promise((resolve, reject) => {
      wx.openBluetoothAdapter({
        success: (res) => {
          console.log('打开蓝牙适配器成功', res)
          resolve(res)
        },
        fail: (err) => {
          console.error('打开蓝牙适配器失败', err)
          wx.showToast({
            title: '请打开蓝牙',
            icon: 'none'
          })
          reject(err)
        }
      })
    })
  }

  async closeAdapter() {
    return new Promise((resolve, reject) => {
      wx.closeBluetoothAdapter({
        success: (res) => {
          console.log('关闭蓝牙适配器成功', res)
          resolve(res)
        },
        fail: (err) => {
          console.error('关闭蓝牙适配器失败', err)
          reject(err)
        }
      })
    })
  }

  startScan(callback) {
    if (this.isScanning) {
      return
    }
    
    this.isScanning = true
    this.devices = []

    wx.startBluetoothDevicesDiscovery({
      allowDuplicatesKey: false,
      success: () => {
        console.log('开始扫描设备')
      },
      fail: (err) => {
        console.error('开始扫描失败', err)
        this.isScanning = false
      }
    })

    wx.onBluetoothDeviceFound((res) => {
      res.devices.forEach(device => {
        if (!device.name && !device.localName) {
          return
        }
        const existing = this.devices.find(d => d.deviceId === device.deviceId)
        if (!existing) {
          this.devices.push({
            deviceId: device.deviceId,
            name: device.name || device.localName || '未知设备',
            RSSI: device.RSSI,
            advertisData: device.advertisData
          })
          if (callback) {
            callback(this.devices)
          }
        }
      })
    })
  }

  stopScan() {
    if (!this.isScanning) {
      return
    }
    this.isScanning = false
    wx.stopBluetoothDevicesDiscovery({
      success: () => {
        console.log('停止扫描')
      }
    })
  }

  async connectDevice(deviceId, deviceName) {
    if (this.isConnecting) {
      wx.showToast({ title: '正在连接中...', icon: 'none' })
      return
    }

    this.isConnecting = true
    this.stopScan()

    try {
      await new Promise((resolve, reject) => {
        wx.createBLEConnection({
          deviceId,
          success: () => {
            console.log('连接设备成功')
            app.globalData.deviceId = deviceId
            app.globalData.deviceName = deviceName
            resolve()
          },
          fail: (err) => {
            console.error('连接设备失败', err)
            reject(err)
          }
        })
      })

      await this.getBLEDeviceServices(deviceId)
      app.globalData.connected = true
      this.isConnecting = false
      return true
    } catch (err) {
      this.isConnecting = false
      throw err
    }
  }

  async getBLEDeviceServices(deviceId) {
    return new Promise((resolve, reject) => {
      wx.getBLEDeviceServices({
        deviceId,
        success: async (res) => {
          console.log('获取服务列表', res.services)
          for (let service of res.services) {
            try {
              await this.getBLEDeviceCharacteristics(deviceId, service.uuid)
              if (app.globalData.writeCharacteristicId && app.globalData.notifyCharacteristicId) {
                resolve()
                return
              }
            } catch (e) {
              console.error('获取特征值失败', e)
            }
          }
          reject(new Error('未找到可用的服务'))
        },
        fail: (err) => {
          reject(err)
        }
      })
    })
  }

  async getBLEDeviceCharacteristics(deviceId, serviceId) {
    return new Promise((resolve, reject) => {
      wx.getBLEDeviceCharacteristics({
        deviceId,
        serviceId,
        success: (res) => {
          console.log('获取特征值', res.characteristics)
          for (let char of res.characteristics) {
            if (char.properties.write) {
              app.globalData.serviceId = serviceId
              app.globalData.writeCharacteristicId = char.uuid
            }
            if (char.properties.notify || char.properties.indicate) {
              app.globalData.serviceId = serviceId
              app.globalData.notifyCharacteristicId = char.uuid
              this.enableNotify(deviceId, serviceId, char.uuid)
            }
          }
          resolve()
        },
        fail: (err) => {
          reject(err)
        }
      })
    })
  }

  enableNotify(deviceId, serviceId, characteristicId) {
    wx.notifyBLECharacteristicValueChange({
      deviceId,
      serviceId,
      characteristicId,
      state: true,
      success: () => {
        console.log('启用通知成功')
      },
      fail: (err) => {
        console.error('启用通知失败', err)
      }
    })
  }

  async writeData(data) {
    const { deviceId, serviceId, writeCharacteristicId } = app.globalData
    if (!deviceId || !serviceId || !writeCharacteristicId) {
      throw new Error('设备未连接')
    }

    return new Promise((resolve, reject) => {
      const buffer = this.string2ArrayBuffer(data)
      wx.writeBLECharacteristicValue({
        deviceId,
        serviceId,
        characteristicId: writeCharacteristicId,
        value: buffer,
        success: (res) => {
          console.log('写入数据成功', res)
          resolve(res)
        },
        fail: (err) => {
          console.error('写入数据失败', err)
          reject(err)
        }
      })
    })
  }

  async disconnect() {
    const { deviceId } = app.globalData
    if (!deviceId) {
      return
    }

    return new Promise((resolve, reject) => {
      wx.closeBLEConnection({
        deviceId,
        success: () => {
          console.log('断开连接成功')
          app.globalData.connected = false
          app.globalData.deviceId = ''
          app.globalData.deviceName = ''
          app.globalData.serviceId = ''
          app.globalData.writeCharacteristicId = ''
          app.globalData.notifyCharacteristicId = ''
          resolve()
        },
        fail: (err) => {
          console.error('断开连接失败', err)
          reject(err)
        }
      })
    })
  }

  string2ArrayBuffer(str) {
    const buffer = new ArrayBuffer(str.length)
    const view = new Uint8Array(buffer)
    for (let i = 0; i < str.length; i++) {
      view[i] = str.charCodeAt(i)
    }
    return buffer
  }

  arrayBuffer2String(buffer) {
    return String.fromCharCode.apply(null, new Uint8Array(buffer))
  }

  getSignalStrength(RSSI) {
    if (RSSI >= -50) return '极强'
    if (RSSI >= -60) return '很强'
    if (RSSI >= -70) return '强'
    if (RSSI >= -80) return '一般'
    return '弱'
  }
}

module.exports = new BLEManager()
