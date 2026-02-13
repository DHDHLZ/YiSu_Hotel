// 设备检测工具
export const deviceDetector = {
  // 检测是否为移动设备
  isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  },
  
  // 检测是否为平板设备
  isTablet() {
    const userAgent = navigator.userAgent;
    return /iPad|Android(?!.*Mobile)/i.test(userAgent);
  },
  
  // 检测是否为桌面设备
  isDesktop() {
    return !this.isMobile() && !this.isTablet();
  },
  
  // 获取设备类型
  getDeviceType() {
    if (this.isMobile()) return 'mobile';
    if (this.isTablet()) return 'tablet';
    return 'desktop';
  }
};
