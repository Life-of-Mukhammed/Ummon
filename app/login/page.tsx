import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-1 items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-lg font-bold text-white">
            U
          </div>
          <h1 className="text-xl font-semibold text-slate-900">Ummon Location</h1>
          <p className="mt-1 text-sm text-slate-500">Foot Traffic Analytics platformasiga kirish</p>
        </div>
        <LoginForm />
        <div className="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
          <p className="mb-1 font-medium text-slate-600">Demo hisoblar:</p>
          <p>admin@ummon.uz / admin123 (owner)</p>
          <p>manager@ummon.uz / manager123 (manager)</p>
          <p>analyst@ummon.uz / analyst123 (analyst)</p>
        </div>
      </div>
    </div>
  );
}
