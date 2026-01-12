import { useState } from 'react';
import { login, register } from '../lib/api';
import type { LoginResponse, RegisterResponse } from '../lib/api';

interface LoginProps {
  onLoginSuccess: (user: LoginResponse) => void;
}

const Login = ({ onLoginSuccess }: LoginProps) => {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [idCard, setIdCard] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isRegister) {
      // 注册验证
      if (!username.trim() || !password.trim() || !idCard.trim()) {
        setError('请填写所有必填项（用户名、密码、身份证号）');
        return;
      }
      if (idCard.length !== 18) {
        setError('身份证号必须为18位');
        return;
      }
      if (password.length < 6) {
        setError('密码长度至少为6位');
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const user = await register({
          username: username.trim(),
          password,
          idCard: idCard.trim(),
          phone: phone.trim() || undefined,
        });
        // 注册成功后自动登录
        onLoginSuccess(user as LoginResponse);
      } catch (err: any) {
        setError(err.message || '注册失败，请检查输入信息');
        console.error('Register failed:', err);
      } finally {
        setLoading(false);
      }
    } else {
      // 登录验证
      if (!username.trim() || !password.trim()) {
        setError('请输入用户名和密码');
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const user = await login({ username: username.trim(), password });
        onLoginSuccess(user);
      } catch (err: any) {
        setError(err.message || '登录失败，请检查用户名和密码');
        console.error('Login failed:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 px-4">
      <div className="w-full max-w-md">
        {/* Logo/Title */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg shadow-blue-500/25 mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 className="text-3xl font-semibold text-slate-900 mb-2">
            {isRegister ? '创建账户' : '欢迎回来'}
          </h1>
          <p className="text-slate-500 text-sm">
            {isRegister ? '注册新账户以使用 12306 System' : '登录以继续使用 12306 System'}
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200/50 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Input */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-2">
                用户名
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="请输入用户名"
                className="w-full px-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 text-base"
                disabled={loading}
                autoComplete="username"
              />
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                密码
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isRegister ? "请输入密码（至少6位）" : "请输入密码"}
                className="w-full px-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 text-base"
                disabled={loading}
                autoComplete={isRegister ? "new-password" : "current-password"}
              />
            </div>

            {/* ID Card Input (Register only) */}
            {isRegister && (
              <div>
                <label htmlFor="idCard" className="block text-sm font-medium text-slate-700 mb-2">
                  身份证号 <span className="text-red-500">*</span>
                </label>
                <input
                  id="idCard"
                  type="text"
                  value={idCard}
                  onChange={(e) => setIdCard(e.target.value)}
                  placeholder="请输入18位身份证号"
                  maxLength={18}
                  className="w-full px-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 text-base"
                  disabled={loading}
                  autoComplete="off"
                />
              </div>
            )}

            {/* Phone Input (Register only) */}
            {isRegister && (
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-2">
                  手机号 <span className="text-slate-400 text-xs">(可选)</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="请输入手机号"
                  className="w-full px-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 text-base"
                  disabled={loading}
                  autoComplete="tel"
                />
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={
                loading ||
                !username.trim() ||
                !password.trim() ||
                (isRegister && !idCard.trim())
              }
              className="w-full py-3.5 bg-slate-900 text-white font-medium rounded-2xl hover:bg-slate-800 active:scale-[0.98] transition-all duration-200 disabled:bg-slate-300 disabled:cursor-not-allowed disabled:active:scale-100 shadow-lg shadow-slate-900/10"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {isRegister ? '注册中...' : '登录中...'}
                </span>
              ) : (
                isRegister ? '注册' : '登录'
              )}
            </button>
          </form>

          {/* Toggle Login/Register */}
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError(null);
                setIdCard('');
                setPhone('');
              }}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
              disabled={loading}
            >
              {isRegister ? '已有账户？立即登录' : '没有账户？立即注册'}
            </button>
          </div>

          {/* Footer */}
          <div className="mt-4 text-center">
            <p className="text-xs text-slate-400">
              {isRegister ? '注册即表示您同意我们的服务条款' : '登录即表示您同意我们的服务条款'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

