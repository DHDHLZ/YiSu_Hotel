import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

// 导入路由
import router from './router'

// 导入状态管理
import pinia from './store'

// 导入Vant组件库
import Vant from 'vant'
import 'vant/lib/index.css'

// 导入Element Plus组件库
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

// 导入Font Awesome图标
import '@fortawesome/fontawesome-free/css/all.min.css'

const app = createApp(App)

// 使用插件
app.use(router)
app.use(pinia)
app.use(Vant)
app.use(ElementPlus)

app.mount('#app')
