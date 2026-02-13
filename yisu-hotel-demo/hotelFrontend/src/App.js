import {BrowserRouter,Route,Routes} from 'react-router-dom'//路由的相关设置
//导入页面组件
import Login from './views/Login/Login';
import MerchartLayout from './views/Layout/MerchantLayout/MerchartLayout';
import AdministratorLayout from './views/Layout/AdministratorLayout/AdministratorLayout';
import Signin from './views/Signin/Signin';
import Character from './views/Signin/Character/Character';
import MerchantSignin from './views/Signin/MerchantSignin/MerchantSignin';
import AdministratorSignin from './views/Signin/AdmSignin/AdministratorSignin/AdministratorSignin';
import InviteCodeVerify from './views/Signin/AdmSignin/InvitecodeVerify/InvitecodeVerify';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/Character" element={<Character/>} />
        <Route path="/Character/MerchantSignin" element={<MerchantSignin />} />
        <Route path="/Character/InviteCodeVerify" element={<InviteCodeVerify />} />
         <Route path="/Character/InviteCodeVerify/AdministratorSignin" element={<AdministratorSignin />} />

        <Route path="/MerchartLayout" element={<MerchartLayout />} />
        <Route path="/AdministratorLayout" element={<AdministratorLayout />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
