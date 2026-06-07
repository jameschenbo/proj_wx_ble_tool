App({
  globalData: {
    connected: false,
    deviceId: '',
    deviceName: '',
    serviceId: '',
    writeCharacteristicId: '',
    notifyCharacteristicId: ''
  },
  onLaunch() {
    console.log('App Launch')
  },
  onShow() {
    console.log('App Show')
  },
  onHide() {
    console.log('App Hide')
  }
})