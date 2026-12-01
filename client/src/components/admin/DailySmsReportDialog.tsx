import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  FileSpreadsheet,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle,
  Smartphone,
  PhoneCall,
  User,
  Users,
  Shield,
  Layers,
  Calendar,
  AlertTriangle,
  Info,
  Clock,
  Eye,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SmsLogItem {
  id: number;
  recipient_mobile: string;
  recipient_name: string | null;
  recipient_role: string | null;
  scheme_id: string | null;
  scheme_name: string | null;
  alert_type: string;
  message_text: string;
  dlt_template_id: string | null;
  gateway_status: number | null;
  gateway_response: string | null;
  status: 'SUCCESS' | 'FAILURE';
  error_message: string | null;
  sent_date: string;
  sent_at: string;
}

interface SmsReportResponse {
  success: boolean;
  stats: {
    total: number;
    success: number;
    failure: number;
    uniqueRecipients: number;
    uniqueSchemes: number;
  };
  availableDates: Array<{ date_str: string; count: number }>;
  count: number;
  logs: SmsLogItem[];
}

interface DailySmsReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function DailySmsReportDialog({ open, onOpenChange }: DailySmsReportDialogProps) {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | 'SUCCESS' | 'FAILURE'>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedLog, setSelectedLog] = useState<SmsLogItem | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  // Fetch report data
  const { data, isLoading, refetch, isFetching } = useQuery<SmsReportResponse>({
    queryKey: ['/api/admin/engineers/sms-report', selectedDate, selectedStatus, searchTerm],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedDate && selectedDate !== 'all') params.append('date', selectedDate);
      if (selectedStatus && selectedStatus !== 'ALL') params.append('status', selectedStatus);
      if (searchTerm.trim()) params.append('search', searchTerm.trim());

      const res = await fetch(`/api/admin/engineers/sms-report?${params.toString()}`);
      if (!res.ok) {
        throw new Error('Failed to load SMS dispatch report');
      }
      return res.json();
    },
    enabled: open,
    refetchInterval: open ? 30000 : false,
  });

  const stats = data?.stats || {
    total: 0,
    success: 0,
    failure: 0,
    uniqueRecipients: 0,
    uniqueSchemes: 0,
  };

  const logs = data?.logs || [];
  const availableDates = data?.availableDates || [];

  // Export to Excel handler
  const handleExportExcel = async () => {
    try {
      setIsExporting(true);
      const params = new URLSearchParams();
      if (selectedDate && selectedDate !== 'all') params.append('date', selectedDate);
      if (selectedStatus && selectedStatus !== 'ALL') params.append('status', selectedStatus);
      if (searchTerm.trim()) params.append('search', searchTerm.trim());

      const url = `/api/admin/engineers/sms-report/export?${params.toString()}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to download Excel report');
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      const fileDate = selectedDate !== 'all' ? selectedDate : new Date().toISOString().slice(0, 10);
      a.download = `Daily_SMS_Dispatch_Report_${fileDate}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);

      toast({
        title: 'Report Downloaded',
        description: 'Daily SMS dispatch report has been exported to Excel successfully.',
      });
    } catch (err: any) {
      toast({
        title: 'Export Failed',
        description: err.message || 'Unable to download report',
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const formatTimestamp = (isoString?: string, dateFallback?: string) => {
    if (!isoString) return dateFallback || '-';
    try {
      const d = new Date(isoString);
      return d.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-6xl w-[96vw] max-h-[92vh] flex flex-col p-0 overflow-hidden bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xl">
          {/* Header */}
          <DialogHeader className="p-6 bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white flex-shrink-0">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20">
                    <Smartphone className="w-5 h-5 text-blue-200" />
                  </div>
                  <div>
                    <DialogTitle className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                      Daily SMS Dispatch Report
                      <Badge className="bg-amber-400 text-slate-950 font-bold hover:bg-amber-300 text-[11px] px-2">
                        Admin Only
                      </Badge>
                    </DialogTitle>
                    <DialogDescription className="text-blue-100 text-xs mt-0.5">
                      Daily SMS sent metrics, delivery success & failure counts, engineer recipients, and message details.
                    </DialogDescription>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-start sm:self-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  className="bg-white/10 hover:bg-white/20 text-white border-white/20 hover:text-white text-xs h-8"
                >
                  <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isFetching ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleExportExcel}
                  disabled={isExporting || logs.length === 0}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white border-none text-xs font-semibold h-8 shadow-sm"
                >
                  <FileSpreadsheet className={`w-3.5 h-3.5 mr-1.5 ${isExporting ? 'animate-spin' : ''}`} />
                  {isExporting ? 'Generating...' : 'Export Excel (.xlsx)'}
                </Button>
              </div>
            </div>

            {/* Quick KPI Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-5">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2.5 border border-white/15">
                <div className="text-[11px] font-medium text-blue-100 uppercase tracking-wider">Total Sent</div>
                <div className="text-2xl font-extrabold text-white mt-0.5">{stats.total}</div>
                <div className="text-[10px] text-blue-200 mt-0.5">Attempted dispatches</div>
              </div>

              <div className="bg-emerald-500/20 backdrop-blur-sm rounded-lg p-2.5 border border-emerald-400/30">
                <div className="text-[11px] font-medium text-emerald-200 uppercase tracking-wider flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-300" /> Success Count
                </div>
                <div className="text-2xl font-extrabold text-emerald-100 mt-0.5">{stats.success}</div>
                <div className="text-[10px] text-emerald-200 mt-0.5">
                  {stats.total > 0 ? `${Math.round((stats.success / stats.total) * 100)}% delivery rate` : '0%'}
                </div>
              </div>

              <div className="bg-rose-500/20 backdrop-blur-sm rounded-lg p-2.5 border border-rose-400/30">
                <div className="text-[11px] font-medium text-rose-200 uppercase tracking-wider flex items-center gap-1">
                  <XCircle className="w-3 h-3 text-rose-300" /> Failure Count
                </div>
                <div className="text-2xl font-extrabold text-rose-100 mt-0.5">{stats.failure}</div>
                <div className="text-[10px] text-rose-200 mt-0.5">
                  {stats.total > 0 ? `${Math.round((stats.failure / stats.total) * 100)}% failed` : '0%'}
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2.5 border border-white/15">
                <div className="text-[11px] font-medium text-blue-100 uppercase tracking-wider flex items-center gap-1">
                  <Users className="w-3 h-3 text-blue-200" /> Recipients
                </div>
                <div className="text-2xl font-extrabold text-white mt-0.5">{stats.uniqueRecipients}</div>
                <div className="text-[10px] text-blue-200 mt-0.5">Unique mobile contacts</div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2.5 border border-white/15 col-span-2 sm:col-span-1">
                <div className="text-[11px] font-medium text-blue-100 uppercase tracking-wider flex items-center gap-1">
                  <Layers className="w-3 h-3 text-blue-200" /> Schemes
                </div>
                <div className="text-2xl font-extrabold text-white mt-0.5">{stats.uniqueSchemes}</div>
                <div className="text-[10px] text-blue-200 mt-0.5">Schemes with alerts</div>
              </div>
            </div>
          </DialogHeader>

          {/* Filters Bar */}
          <div className="p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
            {/* Date selector */}
            <div className="w-48">
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Filter by Date
              </label>
              <Select value={selectedDate} onValueChange={setSelectedDate}>
                <SelectTrigger className="h-8 text-xs bg-slate-50 dark:bg-slate-800">
                  <Calendar className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
                  <SelectValue placeholder="Select Date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Dates (Historical)</SelectItem>
                  {availableDates.map((d) => (
                    <SelectItem key={d.date_str} value={d.date_str}>
                      {d.date_str} ({d.count} SMS)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status selector */}
            <div className="w-40">
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Status
              </label>
              <Select value={selectedStatus} onValueChange={(val: any) => setSelectedStatus(val)}>
                <SelectTrigger className="h-8 text-xs bg-slate-50 dark:bg-slate-800">
                  <SelectValue placeholder="Delivery Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="SUCCESS">Success Only</SelectItem>
                  <SelectItem value="FAILURE">Failed Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Recipient / Scheme Search */}
            <div className="flex-1 min-w-[200px]">
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Search Recipient / Mobile / Scheme
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                <Input
                  type="text"
                  placeholder="e.g. 9653339010, Aniruddha, Pressure, 7940695..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-8 text-xs pl-8 bg-slate-50 dark:bg-slate-800"
                />
              </div>
            </div>

            {/* Clear Filters */}
            {(selectedDate !== 'all' || selectedStatus !== 'ALL' || searchTerm.trim()) && (
              <div className="self-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSelectedDate('all');
                    setSelectedStatus('ALL');
                    setSearchTerm('');
                  }}
                  className="h-8 text-xs text-slate-500 hover:text-slate-800"
                >
                  Reset Filters
                </Button>
              </div>
            )}
          </div>

          {/* Table Container */}
          <div className="flex-1 overflow-auto p-4">
            {isLoading ? (
              <div className="py-20 text-center">
                <RefreshCw className="w-8 h-8 mx-auto animate-spin text-blue-600 mb-2" />
                <p className="text-sm text-slate-500 font-medium">Loading SMS dispatch records...</p>
              </div>
            ) : logs.length === 0 ? (
              <div className="py-16 text-center bg-white dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                <Smartphone className="w-10 h-10 mx-auto text-slate-400 mb-3" />
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">No SMS records found</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  No SMS dispatch entries match the current date and filter criteria. SMS notifications trigger during the daily alert cron run (or via Test SMS Gateway).
                </p>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                <Table>
                  <TableHeader className="bg-slate-100 dark:bg-slate-900 sticky top-0 z-10">
                    <TableRow>
                      <TableHead className="w-12 text-center text-xs font-bold text-slate-600 dark:text-slate-300">#</TableHead>
                      <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-300">Date & Time</TableHead>
                      <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-300">To Whom Sent (Recipient)</TableHead>
                      <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-300">Role / Designation</TableHead>
                      <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-300">Mobile No</TableHead>
                      <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-300">Scheme ID & Name</TableHead>
                      <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-300">Alert Type</TableHead>
                      <TableHead className="text-center text-xs font-bold text-slate-600 dark:text-slate-300">Status</TableHead>
                      <TableHead className="text-right text-xs font-bold text-slate-600 dark:text-slate-300">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.map((log, index) => (
                      <TableRow key={log.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/50">
                        <TableCell className="text-center text-xs text-slate-400 font-mono">
                          {index + 1}
                        </TableCell>
                        <TableCell className="text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 font-medium">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {formatTimestamp(log.sent_at, log.sent_date)}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-blue-500" />
                            {log.recipient_name || 'Engineer Contact'}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {log.recipient_role ? (
                            <Badge variant="outline" className="text-[11px] font-medium border-slate-300 bg-slate-50">
                              {log.recipient_role}
                            </Badge>
                          ) : (
                            <span className="text-slate-400 text-xs">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs font-mono font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <PhoneCall className="w-3 h-3 text-emerald-500" />
                            {log.recipient_mobile}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-slate-700 dark:text-slate-300 max-w-[200px] truncate">
                          {log.scheme_name || log.scheme_id ? (
                            <div>
                              <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                                {log.scheme_name || `Scheme ${log.scheme_id}`}
                              </div>
                              {log.scheme_id && (
                                <div className="text-[10px] text-slate-400 font-mono">ID: {log.scheme_id}</div>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs whitespace-nowrap">
                          <Badge
                            className={`text-[11px] font-semibold ${
                              log.alert_type.includes('Pressure')
                                ? 'bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-200'
                                : log.alert_type.includes('Chlorine')
                                ? 'bg-cyan-100 text-cyan-800 border-cyan-200 hover:bg-cyan-200'
                                : log.alert_type.includes('LPCD')
                                ? 'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200'
                                : 'bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-200'
                            }`}
                          >
                            {log.alert_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center whitespace-nowrap">
                          {log.status === 'SUCCESS' ? (
                            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200 text-[11px] font-semibold gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Delivered
                            </Badge>
                          ) : (
                            <Badge className="bg-rose-100 text-rose-800 border-rose-300 hover:bg-rose-200 text-[11px] font-semibold gap-1">
                              <XCircle className="w-3 h-3 text-rose-600" /> Failed
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedLog(log)}
                            className="h-7 px-2 text-xs text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1" /> View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-3.5 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <div>
              Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{logs.length}</span> log records
              {selectedDate !== 'all' && ` for ${selectedDate}`}
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Success: {stats.success}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span> Failed: {stats.failure}
              </span>
              <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="h-7 text-xs">
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Detail Inspection Modal */}
      {selectedLog && (
        <Dialog open={Boolean(selectedLog)} onOpenChange={(open) => !open && setSelectedLog(null)}>
          <DialogContent className="max-w-lg bg-white dark:bg-slate-900 p-6 rounded-xl shadow-2xl">
            <DialogHeader>
              <div className="flex items-center justify-between">
                <DialogTitle className="text-base font-bold flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-blue-600" />
                  SMS Dispatch Details #{selectedLog.id}
                </DialogTitle>
                <Badge
                  className={
                    selectedLog.status === 'SUCCESS'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-rose-100 text-rose-800 border-rose-300'
                  }
                >
                  {selectedLog.status}
                </Badge>
              </div>
              <DialogDescription className="text-xs text-slate-500">
                Dispatched at {formatTimestamp(selectedLog.sent_at, selectedLog.sent_date)}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3.5 text-xs mt-3">
              <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                <div className="font-semibold text-slate-700 dark:text-slate-200 mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-500" /> Recipient Information
                </div>
                <div className="grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-300">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Name:</span>
                    <span className="font-medium text-slate-800 dark:text-slate-100">
                      {selectedLog.recipient_name || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Role / Designation:</span>
                    <span className="font-medium text-slate-800 dark:text-slate-100">
                      {selectedLog.recipient_role || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Mobile:</span>
                    <span className="font-mono font-medium text-slate-800 dark:text-slate-100">
                      {selectedLog.recipient_mobile}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Scheme ID:</span>
                    <span className="font-mono font-medium text-slate-800 dark:text-slate-100">
                      {selectedLog.scheme_id || 'N/A'}
                    </span>
                  </div>
                </div>
                {selectedLog.scheme_name && (
                  <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                    <span className="text-slate-400 block text-[10px]">Scheme Name:</span>
                    <span className="font-medium text-slate-800 dark:text-slate-100">
                      {selectedLog.scheme_name}
                    </span>
                  </div>
                )}
              </div>

              {/* Message text */}
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Dispatched Message (DLT Approved Template)
                </label>
                <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-lg text-slate-800 dark:text-blue-100 leading-relaxed text-xs">
                  {selectedLog.message_text}
                </div>
                {selectedLog.dlt_template_id && (
                  <div className="text-[10px] text-slate-400 mt-1 font-mono">
                    Template ID: {selectedLog.dlt_template_id}
                  </div>
                )}
              </div>

              {/* Gateway response / error */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                <div className="font-semibold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-slate-500" /> Gateway Diagnostics
                </div>
                <div className="text-slate-600 dark:text-slate-300 space-y-1">
                  <div>
                    <span className="text-slate-400">Gateway Status Code: </span>
                    <span className="font-mono font-semibold">{selectedLog.gateway_status || (selectedLog.status === 'SUCCESS' ? 200 : 'Error')}</span>
                  </div>
                  {selectedLog.error_message && (
                    <div className="text-rose-600 dark:text-rose-400">
                      <span className="font-semibold">Error Message: </span>
                      {selectedLog.error_message}
                    </div>
                  )}
                  {selectedLog.gateway_response && (
                    <div className="text-[11px] font-mono bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-800 overflow-x-auto">
                      {selectedLog.gateway_response}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <Button size="sm" onClick={() => setSelectedLog(null)}>
                Close
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
