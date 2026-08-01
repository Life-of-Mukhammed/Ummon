import NewLocationForm from "./new-location-form";

export default function NewLocationPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Yangi obyekt qo&apos;shish</h1>
        <p className="text-sm text-slate-500">Do&apos;kon, filial yoki savdo markazi ma&apos;lumotlarini kiriting</p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <NewLocationForm />
      </div>
    </div>
  );
}
