import { useState, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { format, differenceInDays, addMonths } from "date-fns";
import { th } from "date-fns/locale";
import ConfirmDialog from "@/components/ConfirmDialog";
import { exportToExcel } from "@/lib/exportExcel";
import { CalendarDays, Download, Eye, Plus, Wrench, AlertTriangle, CheckCircle } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type MaintenanceSchedule = Database["public"]["Tables"]["water_maintenance_schedule"]["Row"] & {
  water_assets: Pick<Database["public"]["Tables"]["water_assets"]["Row"], "name" | "serial_no"> | null;
};

export default function WaterMaintenanceTab() {
  const { user, profile, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [showAssetForm, setShowAssetForm] = useState(false);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [showTestForm, setShowTestForm] = useState(false);
  const [inspectionTarget, setInspectionTarget] = useState<MaintenanceSchedule | null>(null);
  const [historyTarget, setHistoryTarget] = useState<MaintenanceSchedule | null>(null);
  const [historyDateFrom, setHistoryDateFrom] = useState("");
  const [historyDateTo, setHistoryDateTo] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ table: string; id: string } | null>(null);

  const { data: assets = [] } = useQuery({
    queryKey: ["water-assets"],
    queryFn: async () => { const { data } = await supabase.from("water_assets").select("*").order("name"); return data || []; },
  });

  const { data: schedules = [] } = useQuery({
    queryKey: ["water-schedules"],
    queryFn: async () => { const { data } = await supabase.from("water_maintenance_schedule").select("*, water_assets(name, serial_no)").order("next_due"); return data || []; },
  });

  const { data: tests = [] } = useQuery({
    queryKey: ["water-emergency-tests"],
    queryFn: async () => { const { data } = await supabase.from("water_emergency_tests").select("*").order("created_at", { ascending: false }).limit(50); return data || []; },
  });

  const { data: maintenanceLogs = [], isLoading: isLoadingHistory, isError: isHistoryError, error: historyError } = useQuery({
    queryKey: ["water-maintenance-logs", historyTarget?.id],
    enabled: !!historyTarget,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("water_maintenance_logs")
        .select("*")
        .eq("schedule_id", historyTarget.id)
        .order("inspected_on", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });
  const isInvalidHistoryRange = !!historyDateFrom && !!historyDateTo && historyDateFrom > historyDateTo;
  const filteredMaintenanceLogs = useMemo(
    () => maintenanceLogs.filter((log) =>
      !isInvalidHistoryRange &&
      (!historyDateFrom || log.inspected_on >= historyDateFrom) &&
      (!historyDateTo || log.inspected_on <= historyDateTo)
    ),
    [maintenanceLogs, historyDateFrom, historyDateTo, isInvalidHistoryRange],
  );

  const addAsset = useMutation({
    mutationFn: async (fd: FormData) => {
      const { error } = await supabase.from("water_assets").insert({
        name: fd.get("name") as string, serial_no: (fd.get("serial_no") as string) || null,
        install_date: (fd.get("install_date") as string) || null,
        lifespan_years: fd.get("lifespan_years") ? Number(fd.get("lifespan_years")) : null,
        status: fd.get("status") as string || "active", notes: (fd.get("notes") as string) || null,
      });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("เพิ่มอุปกรณ์สำเร็จ"); queryClient.invalidateQueries({ queryKey: ["water-assets"] }); setShowAssetForm(false); },
    onError: (e: any) => toast.error(e.message),
  });

  const addSchedule = useMutation({
    mutationFn: async (fd: FormData) => {
      const lastInspected = (fd.get("last_inspected_date") as string) || null;
      const months = Number(fd.get("frequency_months")) || 1;
      const freqLabel = months === 1 ? "monthly" : months === 3 ? "quarterly" : months === 6 ? "biannual" : "yearly";
      // Client-side calc: next_due = last_inspected + months
      const nextDue = lastInspected
        ? format(addMonths(new Date(lastInspected), months), "yyyy-MM-dd")
        : format(addMonths(new Date(), months), "yyyy-MM-dd");
      const { error } = await (supabase as any).from("water_maintenance_schedule").insert({
        asset_id: (fd.get("asset_id") as string) || null,
        task_name: fd.get("task_name") as string,
        frequency: freqLabel,
        frequency_months: months,
        last_inspected_date: lastInspected,
        next_due: nextDue,
        assigned_to: (fd.get("assigned_to") as string) || null,
        notes: (fd.get("notes") as string) || null,
      });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("เพิ่มแผน PM สำเร็จ"); queryClient.invalidateQueries({ queryKey: ["water-schedules"] }); setShowScheduleForm(false); },
    onError: (e: any) => toast.error(e.message),
  });

  const addTest = useMutation({
    mutationFn: async (fd: FormData) => {
      if (!user) throw new Error("ไม่ได้เข้าสู่ระบบ");
      const pumpStatus = fd.get("pump_status") as string;
      const { error } = await supabase.from("water_emergency_tests").insert({
        pump_status: pumpStatus, pressure_bar: fd.get("pressure_bar") ? Number(fd.get("pressure_bar")) : null,
        fuel_level: (fd.get("fuel_level") as string) || null, tester_id: user.id,
        tester_name: profile?.full_name || "", notes: (fd.get("notes") as string) || null,
        status: pumpStatus === "normal" ? "pass" : "fail",
      });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("บันทึกการทดสอบสำเร็จ"); queryClient.invalidateQueries({ queryKey: ["water-emergency-tests"] }); setShowTestForm(false); },
    onError: (e: any) => toast.error(e.message),
  });

  const recordInspection = useMutation({
    mutationFn: async ({ scheduleId, formData }: { scheduleId: string; formData: FormData }) => {
      if (!user) throw new Error("ไม่ได้เข้าสู่ระบบ");
      const { error } = await supabase.rpc("record_water_maintenance", {
        p_schedule_id: scheduleId,
        p_inspected_on: formData.get("inspected_on") as string,
        p_result: formData.get("result") as string,
        p_notes: (formData.get("notes") as string) || "",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("บันทึกผลตรวจเช็คสำเร็จ");
      queryClient.invalidateQueries({ queryKey: ["water-schedules"] });
      queryClient.invalidateQueries({ queryKey: ["water-maintenance-logs"] });
      setInspectionTarget(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteItem = useMutation({
    mutationFn: async ({ table, id }: { table: string; id: string }) => {
      const { error } = await supabase.from(table as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("ลบสำเร็จ");
      queryClient.invalidateQueries({ queryKey: ["water-assets"] });
      queryClient.invalidateQueries({ queryKey: ["water-schedules"] });
      queryClient.invalidateQueries({ queryKey: ["water-emergency-tests"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  // Client-side computation only (no polling). Computed once per render from data fetched once.
  const getDueStatus = (nextDue: string) => {
    const days = differenceInDays(new Date(nextDue), new Date());
    if (days < 0) return { label: `เลยกำหนด ${Math.abs(days)} วัน`, color: "bg-red-100 border-red-300 text-red-800", badgeClass: "bg-red-600 text-white", pulse: false };
    if (days <= 14) return { label: `ใกล้ครบกำหนดตรวจเช็ค (${days} วัน)`, color: "bg-amber-50 border-amber-300 text-amber-800", badgeClass: "bg-amber-500 text-white animate-pulse", pulse: true };
    return { label: `ปกติ · ${format(new Date(nextDue), "d MMM yy", { locale: th })}`, color: "bg-emerald-50 border-emerald-200 text-emerald-800", badgeClass: "bg-emerald-600 text-white", pulse: false };
  };

  const upcomingCount = useMemo(() => {
    return (schedules as any[]).filter((s) => {
      const days = differenceInDays(new Date(s.next_due), new Date());
      return days >= 0 && days <= 14;
    }).length;
  }, [schedules]);
  const overdueCount = useMemo(() => {
    return (schedules as any[]).filter((s) => differenceInDays(new Date(s.next_due), new Date()) < 0).length;
  }, [schedules]);
  const today = format(new Date(), "yyyy-MM-dd");
  const dueSchedules = useMemo(
    () => schedules.filter((s) => s.next_due <= today),
    [schedules, today],
  );
  const exportDueSchedules = () => {
    exportToExcel(
      dueSchedules.map((s) => ({
        "ชื่องานบำรุงรักษา": s.task_name,
        "อุปกรณ์": s.water_assets?.name || "-",
        "หมายเลขเครื่อง": s.water_assets?.serial_no || "-",
        "ความถี่ (เดือน)": s.frequency_months || 1,
        "วันที่ตรวจล่าสุด": s.last_inspected_date || "-",
        "วันที่ครบกำหนด": s.next_due,
        "ผู้รับผิดชอบ": s.assigned_to || "-",
        "หมายเหตุ": s.notes || "-",
      })),
      `water-maintenance-due-${today}`,
      "รายการถึงกำหนด",
    );
  };
  const exportWaterAssets = () => {
    exportToExcel(
      assets.map((asset) => ({
        "ชื่ออุปกรณ์": asset.name,
        "หมายเลขเครื่อง": asset.serial_no || "-",
        "วันติดตั้ง": asset.install_date || "-",
        "อายุใช้งาน (ปี)": asset.lifespan_years ?? "-",
        "สถานะ": asset.status === "active" ? "ปกติ" : asset.status === "broken" ? "ชำรุด" : asset.status === "waiting" ? "รอซ่อม" : asset.status,
        "หมายเหตุ": asset.notes || "-",
      })),
      `water-assets-${today}`,
      "ทะเบียนอุปกรณ์",
    );
    toast.success(`ส่งออกทะเบียนอุปกรณ์ ${assets.length} รายการแล้ว`);
  };
  const exportMaintenanceHistory = () => {
    exportToExcel(
      filteredMaintenanceLogs.map((log) => ({
        "อุปกรณ์": log.asset_name || historyTarget?.water_assets?.name || "ไม่ระบุอุปกรณ์",
        "งานบำรุงรักษา": log.task_name,
        "วันที่ตรวจ": log.inspected_on,
        "ผู้ตรวจ": log.inspector_name || "ผู้ใช้งาน",
        "ผลตรวจ": log.result === "pass" ? "ผ่าน" : "ไม่ผ่าน",
        "หมายเหตุ": log.notes || "-",
      })),
      `water-maintenance-history-${historyDateFrom || "all"}-${historyDateTo || "all"}`,
      "ประวัติการตรวจ",
    );
    toast.success(`ส่งออกประวัติ ${filteredMaintenanceLogs.length} รายการแล้ว`);
  };

  return (
    <div className="space-y-4">
      {(upcomingCount > 0 || overdueCount > 0) && (
        <div className={`rounded-2xl border p-3 flex items-center gap-2 ${overdueCount > 0 ? "bg-red-50 border-red-300 text-red-800" : "bg-amber-50 border-amber-300 text-amber-800"}`}>
          <AlertTriangle className={`h-5 w-5 ${overdueCount > 0 ? "text-red-600" : "text-amber-600 animate-pulse"}`} />
          <p className="text-sm font-semibold">
            {overdueCount > 0 && `มี ${overdueCount} รายการเลยกำหนดตรวจเช็ค`}
            {overdueCount > 0 && upcomingCount > 0 && " · "}
            {upcomingCount > 0 && `มี ${upcomingCount} รายการใกล้ครบกำหนด (ภายใน 14 วัน)`}
          </p>
        </div>
      )}
      {/* Assets Section */}
      <Card className="bg-white rounded-2xl shadow-elevated border-0">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2"><Wrench className="h-5 w-5 text-blue-500" /> ทะเบียนอุปกรณ์</h3>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="rounded-2xl gap-1.5" onClick={exportWaterAssets} disabled={assets.length === 0}>
                <Download className="h-4 w-4" /> ส่งออก ({assets.length})
              </Button>
              {isAdmin && <Button size="sm" className="rounded-2xl gap-1.5" onClick={() => setShowAssetForm(true)}><Plus className="h-4 w-4" /> เพิ่ม</Button>}
            </div>
          </div>
          <div className="space-y-2">
            {assets.map((a: any) => (
              <div key={a.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <p className="text-sm font-semibold">{a.name}</p>
                  <p className="text-xs text-muted-foreground">{a.serial_no || "ไม่ระบุ S/N"} · {a.install_date ? format(new Date(a.install_date), "d MMM yy", { locale: th }) : "-"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={a.status === "active" ? "default" : "destructive"} className="text-[10px] rounded-full">
                    {a.status === "active" ? "ปกติ" : a.status === "broken" ? "ชำรุด" : "รอซ่อม"}
                  </Badge>
                  {isAdmin && <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive" onClick={() => setDeleteTarget({ table: "water_assets", id: a.id })}>✕</Button>}
                </div>
              </div>
            ))}
            {assets.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">ยังไม่มีอุปกรณ์</p>}
          </div>
        </CardContent>
      </Card>

      {/* Maintenance Schedule */}
      <Card className="bg-white rounded-2xl shadow-elevated border-0">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-amber-500" /> ตารางบำรุงรักษา (PM)</h3>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="rounded-2xl gap-1.5" onClick={exportDueSchedules} disabled={dueSchedules.length === 0} title="ส่งออกรายการที่เลยกำหนดหรือครบกำหนดวันนี้">
                <Download className="h-4 w-4" /> ส่งออก ({dueSchedules.length})
              </Button>
              {isAdmin && <Button size="sm" className="rounded-2xl gap-1.5" onClick={() => setShowScheduleForm(true)}><Plus className="h-4 w-4" /> เพิ่ม</Button>}
            </div>
          </div>
          <div className="space-y-2">
            {schedules.map((s) => {
              const due = getDueStatus(s.next_due);
              const months = s.frequency_months || (s.frequency === "monthly" ? 1 : s.frequency === "quarterly" ? 3 : s.frequency === "biannual" ? 6 : s.frequency === "yearly" ? 12 : 1);
              return (
                <div key={s.id} className={`p-3 rounded-xl border ${due.color}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{s.task_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {s.water_assets?.name || "-"} · ทุก {months} เดือน
                        {s.last_inspected_date && ` · ตรวจล่าสุด ${format(new Date(s.last_inspected_date), "d MMM yy", { locale: th })}`}
                      </p>
                      <p className="text-xs mt-0.5">ตรวจครั้งถัดไป: <span className="font-semibold">{format(new Date(s.next_due), "d MMM yy", { locale: th })}</span></p>
                      <div className="mt-2 flex gap-2">
                        <Button variant="outline" size="sm" className="h-7 rounded-xl px-2 text-xs" onClick={() => setInspectionTarget(s)} disabled={!user}>
                          <CheckCircle className="mr-1 h-3.5 w-3.5" /> บันทึกผลตรวจ
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 rounded-xl px-2 text-xs" onClick={() => {
                          setHistoryDateFrom("");
                          setHistoryDateTo("");
                          setHistoryTarget(s);
                        }}>
                          <Eye className="mr-1 h-3.5 w-3.5" /> ประวัติ
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-[10px] font-semibold px-2 py-1 rounded-full ${due.badgeClass}`}>{due.label}</span>
                      {isAdmin && <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive" onClick={() => setDeleteTarget({ table: "water_maintenance_schedule", id: s.id })}>✕</Button>}
                    </div>
                  </div>
                </div>
              );
            })}
            {schedules.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">ยังไม่มีแผน PM</p>}
          </div>
        </CardContent>
      </Card>

      {/* Emergency Tests */}
      <Card className="bg-white rounded-2xl shadow-elevated border-0">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2"><CheckCircle className="h-5 w-5 text-emerald-500" /> ทดสอบปั๊มสำรอง/ฉุกเฉิน</h3>
            <Button size="sm" className="rounded-2xl gap-1.5" onClick={() => setShowTestForm(true)}><Plus className="h-4 w-4" /> บันทึก</Button>
          </div>
          <div className="space-y-2">
            {tests.slice(0, 10).map((t: any) => (
              <div key={t.id} className={`p-3 rounded-xl border ${t.pump_status !== "normal" ? "bg-red-50 border-red-200" : "bg-slate-50 border-slate-200"}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">ปั๊ม: {t.pump_status === "normal" ? "ปกติ" : "ผิดปกติ"} {t.pressure_bar ? `· ${t.pressure_bar} Bar` : ""}</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(t.created_at), "d MMM yy HH:mm", { locale: th })} · {t.tester_name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={t.status === "pass" ? "default" : "destructive"} className="text-[10px] rounded-full">
                      {t.status === "pass" ? "ผ่าน" : "ไม่ผ่าน"}
                    </Badge>
                    {isAdmin && <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive" onClick={() => setDeleteTarget({ table: "water_emergency_tests", id: t.id })}>✕</Button>}
                  </div>
                </div>
              </div>
            ))}
            {tests.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">ยังไม่มีข้อมูล</p>}
          </div>
        </CardContent>
      </Card>

      {/* Add Asset Dialog */}
      <Dialog open={showAssetForm} onOpenChange={setShowAssetForm}>
        <DialogContent className="rounded-3xl max-w-md">
          <DialogHeader><DialogTitle>เพิ่มอุปกรณ์ระบบน้ำ</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); addAsset.mutate(new FormData(e.currentTarget)); }} className="space-y-3">
            <div><Label>ชื่ออุปกรณ์ *</Label><Input name="name" required className="h-11 rounded-2xl" /></div>
            <div><Label>หมายเลขเครื่อง</Label><Input name="serial_no" className="h-11 rounded-2xl" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>วันติดตั้ง</Label><Input name="install_date" type="date" className="h-11 rounded-2xl" /></div>
              <div><Label>อายุใช้งาน (ปี)</Label><Input name="lifespan_years" type="number" className="h-11 rounded-2xl" /></div>
            </div>
            <div><Label>สถานะ</Label>
              <select name="status" className="w-full rounded-2xl border border-input px-3 py-3 text-sm">
                <option value="active">ปกติ</option><option value="broken">ชำรุด</option><option value="waiting">รอซ่อม</option>
              </select>
            </div>
            <div><Label>หมายเหตุ</Label><Input name="notes" className="h-11 rounded-2xl" /></div>
            <Button type="submit" className="w-full h-12 rounded-2xl" disabled={addAsset.isPending}>บันทึก</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Schedule Dialog */}
      <Dialog open={showScheduleForm} onOpenChange={setShowScheduleForm}>
        <DialogContent className="rounded-3xl max-w-md">
          <DialogHeader><DialogTitle>เพิ่มแผนบำรุงรักษา</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); addSchedule.mutate(new FormData(e.currentTarget)); }} className="space-y-3">
            <div><Label>ชื่องาน *</Label><Input name="task_name" required className="h-11 rounded-2xl" placeholder="เช่น ล้างถังพักน้ำ" /></div>
            <div><Label>อุปกรณ์</Label>
              <select name="asset_id" className="w-full rounded-2xl border border-input px-3 py-3 text-sm">
                <option value="">- ไม่ระบุ -</option>
                {assets.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>วันที่ตรวจเช็คครั้งล่าสุด *</Label><Input name="last_inspected_date" type="date" required defaultValue={format(new Date(), "yyyy-MM-dd")} className="h-11 rounded-2xl" /></div>
              <div><Label>ความถี่ (เดือน)</Label>
                <select name="frequency_months" defaultValue="1" className="w-full rounded-2xl border border-input px-3 py-3 text-sm">
                  <option value="1">ทุก 1 เดือน</option>
                  <option value="3">ทุก 3 เดือน</option>
                  <option value="6">ทุก 6 เดือน</option>
                  <option value="12">ทุก 12 เดือน</option>
                </select>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">ระบบจะคำนวณ "วันตรวจครั้งถัดไป" และแจ้งเตือนล่วงหน้า 14 วันโดยอัตโนมัติ</p>
            <div><Label>ผู้รับผิดชอบ</Label><Input name="assigned_to" className="h-11 rounded-2xl" /></div>
            <div><Label>หมายเหตุ</Label><Input name="notes" className="h-11 rounded-2xl" /></div>
            <Button type="submit" className="w-full h-12 rounded-2xl" disabled={addSchedule.isPending}>บันทึก</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!inspectionTarget} onOpenChange={(open) => !open && setInspectionTarget(null)}>
        <DialogContent className="rounded-3xl max-w-md">
          <DialogHeader><DialogTitle>บันทึกผลตรวจเช็ค</DialogTitle></DialogHeader>
          {inspectionTarget && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                recordInspection.mutate({
                  scheduleId: inspectionTarget.id,
                  formData: new FormData(e.currentTarget),
                });
              }}
              className="space-y-3"
            >
              <p className="text-sm text-muted-foreground">{inspectionTarget.water_assets?.name || "ไม่ระบุอุปกรณ์"} · {inspectionTarget.task_name}</p>
              <div><Label>วันที่ตรวจ *</Label><Input name="inspected_on" type="date" required max={today} defaultValue={today} className="h-11 rounded-2xl" /></div>
              <div><Label>ผลตรวจ *</Label>
                <select name="result" className="w-full rounded-2xl border border-input px-3 py-3 text-sm">
                  <option value="pass">ผ่าน</option>
                  <option value="fail">ไม่ผ่าน</option>
                </select>
              </div>
              <div><Label>หมายเหตุ</Label><Textarea name="notes" rows={3} className="rounded-2xl" /></div>
              <Button type="submit" className="w-full h-12 rounded-2xl" disabled={recordInspection.isPending}>บันทึก</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!historyTarget} onOpenChange={(open) => {
        if (!open) {
          setHistoryTarget(null);
          setHistoryDateFrom("");
          setHistoryDateTo("");
        }
      }}>
        <DialogContent className="rounded-3xl max-w-lg">
          <DialogHeader><DialogTitle>ประวัติการตรวจเช็ค</DialogTitle></DialogHeader>
          {historyTarget && <p className="text-sm text-muted-foreground">{historyTarget.water_assets?.name || "ไม่ระบุอุปกรณ์"} · {historyTarget.task_name}</p>}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="history-date-from">ตั้งแต่วันที่</Label>
              <Input id="history-date-from" type="date" value={historyDateFrom} max={historyDateTo || undefined} onChange={(e) => setHistoryDateFrom(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="history-date-to">ถึงวันที่</Label>
              <Input id="history-date-to" type="date" value={historyDateTo} min={historyDateFrom || undefined} onChange={(e) => setHistoryDateTo(e.target.value)} />
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              {isInvalidHistoryRange ? "วันที่เริ่มต้นต้องไม่อยู่หลังวันที่สิ้นสุด" : `พบ ${filteredMaintenanceLogs.length} รายการ`}
            </p>
            <Button size="sm" variant="outline" className="rounded-2xl gap-1.5" onClick={exportMaintenanceHistory} disabled={isLoadingHistory || isHistoryError || filteredMaintenanceLogs.length === 0}>
              <Download className="h-4 w-4" /> ส่งออก Excel
            </Button>
          </div>
          <div className="max-h-[60vh] space-y-2 overflow-y-auto">
            {isLoadingHistory && <p className="py-4 text-center text-sm text-muted-foreground">กำลังโหลดประวัติ...</p>}
            {isHistoryError && <p className="py-4 text-center text-sm text-destructive">โหลดประวัติไม่สำเร็จ: {historyError.message}</p>}
            {!isLoadingHistory && !isHistoryError && filteredMaintenanceLogs.map((log) => (
              <div key={log.id} className="rounded-xl border bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">{format(new Date(log.inspected_on), "d MMM yyyy", { locale: th })}</p>
                  <Badge variant={log.result === "pass" ? "default" : "destructive"} className="rounded-full text-[10px]">
                    {log.result === "pass" ? "ผ่าน" : "ไม่ผ่าน"}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">ตรวจโดย {log.inspector_name || "ผู้ใช้งาน"}</p>
                {log.notes && <p className="mt-1 whitespace-pre-wrap text-sm">{log.notes}</p>}
              </div>
            ))}
            {!isLoadingHistory && !isHistoryError && filteredMaintenanceLogs.length === 0 && (
              <p className="py-4 text-center text-sm text-muted-foreground">
                {maintenanceLogs.length === 0 ? "ยังไม่มีประวัติการตรวจเช็ค" : "ไม่พบประวัติในช่วงวันที่เลือก"}
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Emergency Test Dialog */}
      <Dialog open={showTestForm} onOpenChange={setShowTestForm}>
        <DialogContent className="rounded-3xl max-w-md">
          <DialogHeader><DialogTitle>บันทึกทดสอบปั๊มสำรอง</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); addTest.mutate(new FormData(e.currentTarget)); }} className="space-y-3">
            <div><Label>สถานะปั๊ม *</Label>
              <select name="pump_status" className="w-full rounded-2xl border border-input px-3 py-3 text-sm">
                <option value="normal">ปกติ</option><option value="abnormal">ผิดปกติ</option>
              </select>
            </div>
            <div><Label>แรงดันน้ำ (Bar)</Label><Input name="pressure_bar" type="number" step="0.1" className="h-11 rounded-2xl" /></div>
            <div><Label>ระดับน้ำมันเชื้อเพลิง</Label><Input name="fuel_level" className="h-11 rounded-2xl" placeholder="เช่น เต็ม, 3/4, ครึ่ง" /></div>
            <div><Label>หมายเหตุ</Label><Textarea name="notes" rows={2} className="rounded-2xl" /></div>
            <Button type="submit" className="w-full h-12 rounded-2xl" disabled={addTest.isPending}>บันทึก</Button>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="ยืนยันลบข้อมูล"
        description="ต้องการลบรายการนี้หรือไม่?"
        onConfirm={() => { if (deleteTarget) { deleteItem.mutate(deleteTarget); setDeleteTarget(null); } }}
      />
    </div>
  );
}
