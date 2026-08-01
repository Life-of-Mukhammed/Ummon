import RegisterForm from "./register-form";

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-1 items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-lg font-bold text-white">
            U
          </div>
          <h1 className="text-xl font-semibold text-slate-900">Ummon Location</h1>
          <p className="mt-1 text-sm text-slate-500">Yangi tashkilot yarating</p>
        </div>
        <RegisterForm />
      </div>
    </div>
  );
}
