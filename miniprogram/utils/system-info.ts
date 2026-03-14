export interface CompatibleDeviceEnv {
  platform: WechatMiniprogram.DeviceInfo['platform']
  system: string
  windowWidth: number
  safeAreaTop: number
  sdkVersion: string
  isAndroid: boolean
  isHarmonyOS: boolean
  isDevtools: boolean
  isIOS: boolean
}

const canIUse = (schema: string): boolean =>
  typeof wx.canIUse === 'function' && wx.canIUse(schema)

// 获取统一设备环境信息：
// 1) 新版基础库优先使用 getDeviceInfo/getWindowInfo/getAppBaseInfo；
// 2) 低版本回退 getSystemInfoSync；
// 3) 统一返回平台、窗口与安全区数据。
export const getCompatibleDeviceEnv = (): CompatibleDeviceEnv => {
  const legacySystemInfo = wx.getSystemInfoSync()
  let platform = legacySystemInfo.platform as WechatMiniprogram.DeviceInfo['platform']
  let system = legacySystemInfo.system || ''
  let windowWidth = legacySystemInfo.windowWidth
  let safeAreaTop = legacySystemInfo.safeArea ? legacySystemInfo.safeArea.top : 0
  let sdkVersion = legacySystemInfo.SDKVersion || ''

  const supportsNewApis =
    canIUse('getDeviceInfo') &&
    canIUse('getWindowInfo') &&
    canIUse('getAppBaseInfo')

  if (supportsNewApis) {
    const appBaseInfo = wx.getAppBaseInfo()
    sdkVersion = appBaseInfo.SDKVersion || sdkVersion

    const deviceInfo = wx.getDeviceInfo()
    platform = deviceInfo.platform || platform
    system = deviceInfo.system || system

    const windowInfo = wx.getWindowInfo()
    windowWidth = windowInfo.windowWidth || windowWidth
    safeAreaTop = windowInfo.safeArea ? windowInfo.safeArea.top : safeAreaTop
  }

  const isDevtools = platform === 'devtools'
  const isAndroid = platform === 'android'
  const isHarmonyOS =
    platform === 'ohos' ||
    (isDevtools && (system.includes('HarmonyOS') || system.includes('OpenHarmony')))
  const isIOS = !isAndroid && !isHarmonyOS

  return {
    platform,
    system,
    windowWidth,
    safeAreaTop,
    sdkVersion,
    isAndroid,
    isHarmonyOS,
    isDevtools,
    isIOS,
  }
}
