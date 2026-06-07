
## 1. 架构设计
微信小程序BLE工具采用纯前端架构，所有功能都在小程序端实现，利用微信原生BLE API与设备通信。

```mermaid
graph TB
    subgraph 前端层
        A[BLE扫描页面]
        B[功能主页]
        C[配网页面]
        D[OTA页面]
        E[看板页面]
    end
    subgraph 微信原生API
        F[BLE API]
        G[WiFi API]
        H[文件API]
    end
    subgraph 设备层
        I[BLE设备]
    end
    A --&gt; F
    B --&gt; F
    C --&gt; F
    C --&gt; G
    D --&gt; F
    D --&gt; H
    E --&gt; F
    F --&gt; I
```

## 2. 技术描述
- 前端：微信小程序原生框架 + JavaScript
- 开发框架：微信小程序官方开发工具
- 核心API：wx.openBluetoothAdapter、wx.startBluetoothDevicesDiscovery等BLE相关API
- 状态管理：小程序globalData + 页面间参数传递

## 3. 页面路由定义
| 路由 | 页面名称 | 功能 |
|-------|---------|------|
| pages/index/index | BLE扫描页面 | 首页，扫描和连接BLE设备 |
| pages/function/function | 功能主页 | 配网、OTA、看板功能入口 |
| pages/config/config | 配网页面 | WiFi配网功能 |
| pages/ota/ota | OTA页面 | 固件升级功能 |
| pages/dashboard/dashboard | 看板页面 | 实时数据展示 |

## 4. 核心功能模块

### 4.1 BLE管理模块
- 蓝牙适配器管理
- 设备扫描与发现
- 设备连接与断开
- 服务与特征值获取
- 数据读写与通知

### 4.2 配网模块
- WiFi列表获取
- 配网数据发送
- 配网状态监听

### 4.3 OTA模块
- 固件文件选择
- 固件分片传输
- 升级进度展示
- 升级状态管理

### 4.4 看板模块
- 实时数据接收
- 数据可视化展示
- 历史数据记录

## 5. 数据结构

### 5.1 设备信息
```javascript
interface DeviceInfo {
  deviceId: string;
  name: string;
  RSSI: number;
  advertisData: ArrayBuffer;
}
```

### 5.2 连接状态
```javascript
interface ConnectionState {
  connected: boolean;
  deviceId: string;
  serviceId: string;
  writeCharacteristicId: string;
  notifyCharacteristicId: string;
}
```

### 5.3 看板数据
```javascript
interface SensorData {
  timestamp: number;
  temperature: number;
  humidity: number;
  battery: number;
}
```

