import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Layers,
  Home,
  Database,
  AlertTriangle,
  RefreshCw,
  Filter,
  Droplets,
  Gauge,
  FlaskConical,
  BarChart3,
  Table as TableIcon,
  LayoutGrid,
  Info
} from "lucide-react";

// Mock regional datasets representing the specification data
interface RegionScopeData {
  region: string;
  scope: {
    schemes: number;
    villages: number;
    reservoirs: number;
  };
  iotProgress: {
    schemesTotal: number;
    schemesFully: number;
    villagesTotal: number;
    villagesFully: number;
    reservoirsTotal: number;
    reservoirsFully: number;
  };
  operational: {
    schemes: number;
    villages: number;
    reservoirs: number;
  };
  alerts: {
    lowLpcdSchemes: number;
    lowLpcdVillages: number;
    lowPressureEsr: number;
    residualChlorineOutOfRange: number;
  };
}

const REGIONAL_ACS_DATA: Record<string, RegionScopeData> = {
  all: {
    region: "All Regions",
    scope: {
      schemes: 389,
      villages: 5993,
      reservoirs: 10319,
    },
    iotProgress: {
      schemesTotal: 226,
      schemesFully: 52,
      villagesTotal: 2249,
      villagesFully: 1271,
      reservoirsTotal: 3018,
      reservoirsFully: 2249,
    },
    operational: {
      schemes: 39,
      villages: 255,
      reservoirs: 324,
    },
    alerts: {
      lowLpcdSchemes: 18,
      lowLpcdVillages: 142,
      lowPressureEsr: 76,
      residualChlorineOutOfRange: 95,
    },
  },
  nashik: {
    region: "Nashik",
    scope: { schemes: 92, villages: 1480, reservoirs: 2540 },
    iotProgress: { schemesTotal: 58, schemesFully: 14, villagesTotal: 610, villagesFully: 340, reservoirsTotal: 820, reservoirsFully: 590 },
    operational: { schemes: 11, villages: 72, reservoirs: 94 },
    alerts: { lowLpcdSchemes: 4, lowLpcdVillages: 32, lowPressureEsr: 18, residualChlorineOutOfRange: 22 },
  },
  pune: {
    region: "Pune",
    scope: { schemes: 68, villages: 1050, reservoirs: 1820 },
    iotProgress: { schemesTotal: 42, schemesFully: 10, villagesTotal: 430, villagesFully: 245, reservoirsTotal: 560, reservoirsFully: 410 },
    operational: { schemes: 8, villages: 51, reservoirs: 62 },
    alerts: { lowLpcdSchemes: 3, lowLpcdVillages: 24, lowPressureEsr: 12, residualChlorineOutOfRange: 16 },
  },
  sambhajinagar: {
    region: "Chhatrapati Sambhajinagar",
    scope: { schemes: 84, villages: 1320, reservoirs: 2280 },
    iotProgress: { schemesTotal: 49, schemesFully: 11, villagesTotal: 495, villagesFully: 280, reservoirsTotal: 660, reservoirsFully: 495 },
    operational: { schemes: 7, villages: 48, reservoirs: 59 },
    alerts: { lowLpcdSchemes: 5, lowLpcdVillages: 38, lowPressureEsr: 21, residualChlorineOutOfRange: 26 },
  },
  konkan: {
    region: "Konkan",
    scope: { schemes: 45, villages: 680, reservoirs: 1180 },
    iotProgress: { schemesTotal: 26, schemesFully: 6, villagesTotal: 255, villagesFully: 145, reservoirsTotal: 345, reservoirsFully: 260 },
    operational: { schemes: 4, villages: 28, reservoirs: 36 },
    alerts: { lowLpcdSchemes: 2, lowLpcdVillages: 15, lowPressureEsr: 8, residualChlorineOutOfRange: 10 },
  },
  amravati: {
    region: "Amravati",
    scope: { schemes: 60, villages: 890, reservoirs: 1540 },
    iotProgress: { schemesTotal: 33, schemesFully: 7, villagesTotal: 295, villagesFully: 168, reservoirsTotal: 405, reservoirsFully: 310 },
    operational: { schemes: 5, villages: 33, reservoirs: 44 },
    alerts: { lowLpcdSchemes: 3, lowLpcdVillages: 21, lowPressureEsr: 11, residualChlorineOutOfRange: 13 },
  },
  nagpur: {
    region: "Nagpur",
    scope: { schemes: 40, villages: 573, reservoirs: 959 },
    iotProgress: { schemesTotal: 18, schemesFully: 4, villagesTotal: 164, villagesFully: 93, reservoirsTotal: 228, reservoirsFully: 184 },
    operational: { schemes: 4, villages: 23, reservoirs: 29 },
    alerts: { lowLpcdSchemes: 1, lowLpcdVillages: 12, lowPressureEsr: 6, residualChlorineOutOfRange: 8 },
  },
};

export default function AcsDashboard() {
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"matrix" | "cards">("matrix");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const data = useMemo(() => {
    return REGIONAL_ACS_DATA[selectedRegion] || REGIONAL_ACS_DATA.all;
  }, [selectedRegion]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden border border-blue-800/40">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge className="bg-blue-500/30 text-blue-200 border-blue-400/30 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm">
                Executive Overview
              </Badge>
              <Badge className="bg-amber-500/20 text-amber-300 border-amber-400/30 px-2.5 py-0.5 text-xs font-semibold">
                High Priority
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <Layers className="h-7 w-7 text-cyan-400" />
              ACS Dashboard
            </h1>
            <p className="mt-1 text-sm text-blue-200/90 max-w-2xl font-normal">
              State Water & Sanitation Mission (SWSM) — Macro Project Scope, IoT Integration Milestones & Level 5 Escalation Matrix
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* View Mode Toggle */}
            <div className="bg-white/10 p-1 rounded-xl backdrop-blur-md border border-white/10 flex items-center">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setViewMode("matrix")}
                className={`h-8 px-3 text-xs font-semibold transition-all ${
                  viewMode === "matrix"
                    ? "bg-white text-blue-900 shadow-sm"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
              >
                <TableIcon className="h-3.5 w-3.5 mr-1.5" />
                Matrix View
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setViewMode("cards")}
                className={`h-8 px-3 text-xs font-semibold transition-all ${
                  viewMode === "cards"
                    ? "bg-white text-blue-900 shadow-sm"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5 mr-1.5" />
                Cards View
              </Button>
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={handleRefresh}
              className="h-10 bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-sm text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isRefreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card className="border border-slate-200/80 shadow-sm bg-white rounded-xl">
        <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-slate-700 font-semibold text-sm">
              <Filter className="h-4 w-4 text-blue-600" />
              <span>Region:</span>
            </div>
            <div className="w-64">
              <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                <SelectTrigger className="h-9 bg-slate-50 border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500">
                  <SelectValue placeholder="Select Region" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Regions (State-wide)</SelectItem>
                  <SelectItem value="nashik">Nashik</SelectItem>
                  <SelectItem value="pune">Pune</SelectItem>
                  <SelectItem value="sambhajinagar">Chhatrapati Sambhajinagar</SelectItem>
                  <SelectItem value="konkan">Konkan</SelectItem>
                  <SelectItem value="amravati">Amravati</SelectItem>
                  <SelectItem value="nagpur">Nagpur</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {selectedRegion !== "all" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedRegion("all")}
                className="h-8 text-xs text-blue-600 hover:text-blue-800 hover:bg-blue-50 font-medium"
              >
                Reset Filter
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Info className="h-3.5 w-3.5 text-blue-500" />
            <span>Showing metrics for <strong className="text-slate-800">{data.region}</strong></span>
          </div>
        </CardContent>
      </Card>

      {/* Section 1: Project Scope, IoT Progress & Operational */}
      {viewMode === "matrix" ? (
        /* EXACT MATRIX VIEW MATCHING EXCEL FORMAT */
        <Card className="border border-slate-200 shadow-md overflow-hidden rounded-xl bg-white">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-600" />
                Project Scope & IoT Operational Status
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Progression from Planned Scope to IoT Integration & Operational Commissioning
              </p>
            </div>
            <Badge variant="outline" className="border-blue-300 text-blue-700 bg-blue-50 font-semibold text-xs">
              MVS Schemes
            </Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100 text-slate-700 font-bold uppercase text-[11px] tracking-wider">
                  <th className="py-3.5 px-6 w-1/4 border-r border-slate-200">Category / Stage</th>
                  <th className="py-3.5 px-6 w-1/4 border-r border-slate-200">
                    <div className="flex items-center gap-1.5">
                      <Layers className="h-4 w-4 text-blue-600" />
                      <span>Schemes</span>
                    </div>
                  </th>
                  <th className="py-3.5 px-6 w-1/4 border-r border-slate-200">
                    <div className="flex items-center gap-1.5">
                      <Home className="h-4 w-4 text-emerald-600" />
                      <span>Villages</span>
                    </div>
                  </th>
                  <th className="py-3.5 px-6 w-1/4">
                    <div className="flex items-center gap-1.5">
                      <Database className="h-4 w-4 text-purple-600" />
                      <span>ESR + GSR + MBR</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-medium">
                {/* Row 1: Project Scope (Soft Peach / Warm Amber) */}
                <tr className="bg-amber-50/70 hover:bg-amber-100/60 transition-colors">
                  <td className="py-4 px-6 font-bold text-amber-950 border-r border-amber-200/60">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      <span className="text-sm font-semibold">Project Scope</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 border-r border-amber-200/60 text-slate-900">
                    <div className="text-xs text-amber-800 font-semibold mb-0.5">Scheme in Scope</div>
                    <div className="text-xl font-black text-slate-900">{data.scope.schemes.toLocaleString()}</div>
                  </td>
                  <td className="py-4 px-6 border-r border-amber-200/60 text-slate-900">
                    <div className="text-xs text-amber-800 font-semibold mb-0.5">Village covered</div>
                    <div className="text-xl font-black text-slate-900">{data.scope.villages.toLocaleString()}</div>
                  </td>
                  <td className="py-4 px-6 text-slate-900">
                    <div className="text-xs text-amber-800 font-semibold mb-0.5">ESR + GSR + MBR</div>
                    <div className="text-xl font-black text-slate-900">{data.scope.reservoirs.toLocaleString()}</div>
                  </td>
                </tr>

                {/* Row 2: IoT Progress (Soft Blue) */}
                <tr className="bg-blue-50/70 hover:bg-blue-100/60 transition-colors">
                  <td className="py-4 px-6 font-bold text-blue-950 border-r border-blue-200/60">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                      <span className="text-sm font-semibold">IoT Progress</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 border-r border-blue-200/60 text-slate-900">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">Total Integrated:</span>
                        <span className="font-bold text-blue-800 text-sm">{data.iotProgress.schemesTotal.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs pt-1 border-t border-blue-200/50">
                        <span className="text-slate-600">Fully Integrated:</span>
                        <span className="font-bold text-indigo-700 text-sm">{data.iotProgress.schemesFully.toLocaleString()}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 border-r border-blue-200/60 text-slate-900">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">Total Integrated:</span>
                        <span className="font-bold text-blue-800 text-sm">{data.iotProgress.villagesTotal.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs pt-1 border-t border-blue-200/50">
                        <span className="text-slate-600">Fully Integrated:</span>
                        <span className="font-bold text-indigo-700 text-sm">{data.iotProgress.villagesFully.toLocaleString()}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-slate-900">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">Total Integrated:</span>
                        <span className="font-bold text-blue-800 text-sm">{data.iotProgress.reservoirsTotal.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs pt-1 border-t border-blue-200/50">
                        <span className="text-slate-600">Fully Integrated:</span>
                        <span className="font-bold text-indigo-700 text-sm">{data.iotProgress.reservoirsFully.toLocaleString()}</span>
                      </div>
                    </div>
                  </td>
                </tr>

                {/* Row 3: Operational (Soft Green) */}
                <tr className="bg-emerald-50/70 hover:bg-emerald-100/60 transition-colors">
                  <td className="py-4 px-6 font-bold text-emerald-950 border-r border-emerald-200/60">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                      <span className="text-sm font-semibold">Operational</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 border-r border-emerald-200/60 text-slate-900">
                    <div className="text-xs text-emerald-800 font-semibold mb-0.5">Scheme</div>
                    <div className="text-xl font-black text-emerald-700">{data.operational.schemes.toLocaleString()}</div>
                  </td>
                  <td className="py-4 px-6 border-r border-emerald-200/60 text-slate-900">
                    <div className="text-xs text-emerald-800 font-semibold mb-0.5">Villages</div>
                    <div className="text-xl font-black text-emerald-700">{data.operational.villages.toLocaleString()}</div>
                  </td>
                  <td className="py-4 px-6 text-slate-900">
                    <div className="text-xs text-emerald-800 font-semibold mb-0.5">No. Of ESR</div>
                    <div className="text-xl font-black text-emerald-700">{data.operational.reservoirs.toLocaleString()}</div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        /* CARDS / KPI VIEW */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Schemes */}
          <Card className="border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <Layers className="h-5 w-5 text-blue-600" />
                  Schemes Overview
                </CardTitle>
                <Badge className="bg-blue-100 text-blue-700 border-none">Schemes</Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200/60">
                <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider block">Project Scope</span>
                <span className="text-2xl font-black text-amber-950">{data.scope.schemes.toLocaleString()}</span>
                <span className="text-xs text-amber-700 ml-1.5">Schemes in scope</span>
              </div>

              <div className="bg-blue-50 p-3.5 rounded-xl border border-blue-200/60 space-y-2">
                <span className="text-xs font-semibold text-blue-800 uppercase tracking-wider block">IoT Progress</span>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-600 font-medium">Total Integrated:</span>
                  <span className="font-bold text-blue-900 text-sm">{data.iotProgress.schemesTotal}</span>
                </div>
                <div className="flex justify-between items-center text-xs pt-1 border-t border-blue-200/40">
                  <span className="text-slate-600 font-medium">Fully Integrated:</span>
                  <span className="font-bold text-indigo-800 text-sm">{data.iotProgress.schemesFully}</span>
                </div>
              </div>

              <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200/60">
                <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider block">Operational</span>
                <span className="text-2xl font-black text-emerald-800">{data.operational.schemes.toLocaleString()}</span>
                <span className="text-xs text-emerald-700 ml-1.5">Active schemes</span>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Villages */}
          <Card className="border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <Home className="h-5 w-5 text-emerald-600" />
                  Villages Overview
                </CardTitle>
                <Badge className="bg-emerald-100 text-emerald-700 border-none">Villages</Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200/60">
                <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider block">Project Scope</span>
                <span className="text-2xl font-black text-amber-950">{data.scope.villages.toLocaleString()}</span>
                <span className="text-xs text-amber-700 ml-1.5">Villages covered</span>
              </div>

              <div className="bg-blue-50 p-3.5 rounded-xl border border-blue-200/60 space-y-2">
                <span className="text-xs font-semibold text-blue-800 uppercase tracking-wider block">IoT Progress</span>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-600 font-medium">Total Integrated:</span>
                  <span className="font-bold text-blue-900 text-sm">{data.iotProgress.villagesTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-xs pt-1 border-t border-blue-200/40">
                  <span className="text-slate-600 font-medium">Fully Integrated:</span>
                  <span className="font-bold text-indigo-800 text-sm">{data.iotProgress.villagesFully.toLocaleString()}</span>
                </div>
              </div>

              <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200/60">
                <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider block">Operational</span>
                <span className="text-2xl font-black text-emerald-800">{data.operational.villages.toLocaleString()}</span>
                <span className="text-xs text-emerald-700 ml-1.5">Active villages</span>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: ESR + GSR + MBR */}
          <Card className="border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <Database className="h-5 w-5 text-purple-600" />
                  Reservoirs (ESR + GSR + MBR)
                </CardTitle>
                <Badge className="bg-purple-100 text-purple-700 border-none">Storage</Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200/60">
                <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider block">Project Scope</span>
                <span className="text-2xl font-black text-amber-950">{data.scope.reservoirs.toLocaleString()}</span>
                <span className="text-xs text-amber-700 ml-1.5">Storage reservoirs</span>
              </div>

              <div className="bg-blue-50 p-3.5 rounded-xl border border-blue-200/60 space-y-2">
                <span className="text-xs font-semibold text-blue-800 uppercase tracking-wider block">IoT Progress</span>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-600 font-medium">Total Integrated:</span>
                  <span className="font-bold text-blue-900 text-sm">{data.iotProgress.reservoirsTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-xs pt-1 border-t border-blue-200/40">
                  <span className="text-slate-600 font-medium">Fully Integrated:</span>
                  <span className="font-bold text-indigo-800 text-sm">{data.iotProgress.reservoirsFully.toLocaleString()}</span>
                </div>
              </div>

              <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200/60">
                <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider block">Operational</span>
                <span className="text-2xl font-black text-emerald-800">{data.operational.reservoirs.toLocaleString()}</span>
                <span className="text-xs text-emerald-700 ml-1.5">Operational ESRs</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Section 2: Alerts - Level 5 - 20+ Days */}
      <Card className="border-2 border-red-200/80 shadow-md bg-white rounded-xl overflow-hidden">
        <div className="bg-red-50/80 px-6 py-4 border-b border-red-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 text-red-700 rounded-lg">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-red-700 font-extrabold text-base tracking-wide uppercase">
                  Alert - Level 5 - 20+ Days
                </span>
                <Badge className="bg-red-600 text-white font-bold text-xs uppercase px-2 py-0.5">
                  Critical
                </Badge>
              </div>
              <p className="text-xs text-red-600/90 font-medium mt-0.5">
                Extended anomalous conditions exceeding 20 consecutive days requiring immediate ministerial review
              </p>
            </div>
          </div>

          <div className="text-xs font-semibold text-red-700 bg-red-100/80 border border-red-200 px-3 py-1 rounded-full">
            Total Critical Items: {data.alerts.lowLpcdSchemes + data.alerts.lowLpcdVillages + data.alerts.lowPressureEsr + data.alerts.residualChlorineOutOfRange}
          </div>
        </div>

        {/* Alerts Table / Spec Matrix */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 font-bold uppercase text-[11px] tracking-wider">
                <th className="py-3.5 px-6 w-1/5 border-r border-slate-200 text-red-700">Alert Category</th>
                <th className="py-3.5 px-6 w-1/5 border-r border-slate-200">
                  <div className="flex items-center gap-2">
                    <Droplets className="h-4 w-4 text-blue-600" />
                    <span>Low LPCD In schemes</span>
                  </div>
                </th>
                <th className="py-3.5 px-6 w-1/5 border-r border-slate-200">
                  <div className="flex items-center gap-2">
                    <Home className="h-4 w-4 text-indigo-600" />
                    <span>Low LPCD In Villages</span>
                  </div>
                </th>
                <th className="py-3.5 px-6 w-1/5 border-r border-slate-200">
                  <div className="flex items-center gap-2">
                    <Gauge className="h-4 w-4 text-amber-600" />
                    <span>Low Pressure In ESR</span>
                  </div>
                </th>
                <th className="py-3.5 px-6 w-1/5">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4 text-emerald-600" />
                    <span>Residual Chlorine Out Of Range</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {/* Result Row highlighted yellow as per excel spec */}
              <tr className="bg-yellow-50 hover:bg-yellow-100/70 transition-colors">
                <td className="py-4 px-6 font-bold text-red-700 border-r border-slate-200 text-sm">
                  Result
                </td>
                <td className="py-4 px-6 border-r border-slate-200 bg-yellow-100/90 text-slate-900 font-bold">
                  <div className="text-xl font-black text-red-800">
                    {data.alerts.lowLpcdSchemes}
                  </div>
                  <div className="text-[11px] text-slate-600 font-normal">Schemes with &lt; 55 LPCD</div>
                </td>
                <td className="py-4 px-6 border-r border-slate-200 bg-yellow-100/90 text-slate-900 font-bold">
                  <div className="text-xl font-black text-red-800">
                    {data.alerts.lowLpcdVillages}
                  </div>
                  <div className="text-[11px] text-slate-600 font-normal">Villages with &lt; 55 LPCD</div>
                </td>
                <td className="py-4 px-6 border-r border-slate-200 bg-yellow-100/90 text-slate-900 font-bold">
                  <div className="text-xl font-black text-red-800">
                    {data.alerts.lowPressureEsr}
                  </div>
                  <div className="text-[11px] text-slate-600 font-normal">ESRs with &lt; 0.2 bar pressure</div>
                </td>
                <td className="py-4 px-6 bg-yellow-100/90 text-slate-900 font-bold">
                  <div className="text-xl font-black text-red-800">
                    {data.alerts.residualChlorineOutOfRange}
                  </div>
                  <div className="text-[11px] text-slate-600 font-normal">Out of 0.2 - 0.5 mg/L</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Detailed Alert Cards Breakdown */}
        <div className="p-6 bg-slate-50/50 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium block">Low LPCD (Schemes)</span>
              <span className="text-2xl font-black text-slate-800">{data.alerts.lowLpcdSchemes}</span>
              <span className="text-[11px] text-red-600 font-semibold block mt-0.5">Critical 20+ Days</span>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
              <Droplets className="h-5 w-5" />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium block">Low LPCD (Villages)</span>
              <span className="text-2xl font-black text-slate-800">{data.alerts.lowLpcdVillages}</span>
              <span className="text-[11px] text-red-600 font-semibold block mt-0.5">Critical 20+ Days</span>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-full">
              <Home className="h-5 w-5" />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium block">Low Pressure (ESR)</span>
              <span className="text-2xl font-black text-slate-800">{data.alerts.lowPressureEsr}</span>
              <span className="text-[11px] text-red-600 font-semibold block mt-0.5">Critical 20+ Days</span>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-full">
              <Gauge className="h-5 w-5" />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium block">Chlorine Out of Range</span>
              <span className="text-2xl font-black text-slate-800">{data.alerts.residualChlorineOutOfRange}</span>
              <span className="text-[11px] text-red-600 font-semibold block mt-0.5">Critical 20+ Days</span>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-full">
              <FlaskConical className="h-5 w-5" />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
