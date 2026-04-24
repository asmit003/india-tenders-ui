import { RefreshCcw, Building2, Zap, Shield, Globe, ExternalLink } from "lucide-react";

// Fetch data from your Render API
async function getTenders(sector?: string) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  const url = sector ? `${baseUrl}/api/tenders?sector=${sector}` : `${baseUrl}/api/tenders`;
  
  // Revalidate every 5 minutes (300 seconds) to match your scraper
  const res = await fetch(url, { next: { revalidate: 300 } });
  if (!res.ok) return { data:[] };
  return res.json();
}

export default async function Dashboard({ searchParams }: { searchParams: { sector?: string } }) {
  const data = await getTenders(searchParams.sector);
  const tenders = data.data ||[];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Navigation / Header */}
      <nav className="bg-slate-900 text-white shadow-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-500 p-2 rounded-lg">
              <RefreshCcw className="w-5 h-5 text-slate-900 font-bold" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">India Tenders<span className="text-emerald-400">Tracker</span></h1>
          </div>
          <div className="flex items-center space-x-2 text-sm text-slate-400 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <span>Live Auto-Updates (≥ ₹2000 Cr)</span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-8">
          <a href="/" className={`px-4 py-2 rounded-lg border text-sm font-semibold transition-all ${!searchParams.sector ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 shadow-sm'}`}>All Sectors</a>
          <a href="/?sector=Infrastructure" className={`px-4 py-2 rounded-lg border text-sm font-semibold flex items-center gap-2 transition-all ${searchParams.sector === 'Infrastructure' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 shadow-sm'}`}><Building2 className="w-4 h-4"/> Infrastructure</a>
          <a href="/?sector=Energy" className={`px-4 py-2 rounded-lg border text-sm font-semibold flex items-center gap-2 transition-all ${searchParams.sector === 'Energy' ? 'bg-orange-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 shadow-sm'}`}><Zap className="w-4 h-4"/> Energy</a>
          <a href="/?sector=Defense" className={`px-4 py-2 rounded-lg border text-sm font-semibold flex items-center gap-2 transition-all ${searchParams.sector === 'Defense' ? 'bg-red-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 shadow-sm'}`}><Shield className="w-4 h-4"/> Defense</a>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-medium">Tender Details</th>
                  <th className="px-6 py-4 font-medium">Winner</th>
                  <th className="px-6 py-4 font-medium">Award Value</th>
                  <th className="px-6 py-4 font-medium">Date / Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tenders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                      <RefreshCcw className="w-8 h-8 animate-spin mx-auto text-slate-300 mb-3" />
                      Waiting for the first background scrape to finish... Check back in 5 mins!
                    </td>
                  </tr>
                ) : (
                  tenders.map((tender: any) => (
                    <tr key={tender.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-5">
                        <p className="font-semibold text-slate-900 mb-1 max-w-md truncate">{tender.title}</p>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">{tender.sector}</span>
                          <a href={tender.source_url} target="_blank" className="text-blue-500 hover:text-blue-700 flex items-center gap-1"><Globe className="w-3 h-3"/> {tender.source_portal} <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity"/></a>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="font-medium text-slate-800">{tender.winning_company}</span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="inline-flex items-center px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-700 font-bold text-base">
                          ₹{Number(tender.value_crore).toLocaleString('en-IN')} Cr
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <p className="text-slate-900 font-medium">{new Date(tender.award_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                        <p className="text-slate-500 text-xs mt-0.5">{tender.award_time || "N/A"}</p>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}