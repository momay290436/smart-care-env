import { useState, useMemo, useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { useAuth } from "@/contexts/AuthContext";
import { format, startOfDay, startOfWeek, startOfMonth } from "date-fns";
import { th } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { toast } from "sonner";
import { Check, ChevronsUpDown, Download, Trash2, Flame, ShieldAlert, CheckCircle, RefreshCw, AlertTriangle, XCircle, QrCode } from "lucide-react";
import { Wrench } from "lucide-react";
import { exportToExcel } from "@/lib/exportExcel";
import { createAutoIssue, getIssueSeverity, hasFireCheckAnomaly } from "@/lib/createAutoIssue";
import { getLatestFireCheckPerExtinguisher, isFireCheckNormal } from "@/lib/fireCheckMonthlyStats";
import PageHeader from "@/components/PageHeader";

interface InspectionDetails {
  body_ok: boolean; hose_ok: boolean; handle_ok: boolean;
  gauge_green: boolean; safety_pin_ok: boolean; tamper_seal_ok: boolean;
}

const defaultInspection: InspectionDetails = {
  body_ok: true, hose_ok: true, handle_ok: true,
  gauge_green: true, safety_pin_ok: true, tamper_seal_ok: true,
};

const inspectionItems: { key: keyof InspectionDetails; group: string; label: string; desc: string }[] = [
  { key: "body_ok", group: "สภาพภายนอก", label: "ตัวถัง", desc: "ไม่บุบ ไม่เป็นสนิม ไม่มีรอยกัดกร่อน" },
  { key: "hose_ok", group: "สภาพภายนอก", label: "สายฉีด (Hose)", desc: "ไม่แตกกรอบ ไม่หักงอ ไม่มีสิ่งอุดตัน" },
  { key: "handle_ok", group: "สภาพภายนอก", label: "คันบีบและไกกด", desc: "สภาพสมบูรณ์ ไม่คดงอหรือฝืด" },
  { key: "gauge_green", group: "มาตรวัดความดัน", label: "เข็มวัดอยู่ในแถบสีเขียว", desc: "ซ้าย = แรงดันตก / ขวา = แรงดันเกิน" },
  { key: "safety_pin_ok", group: "อุปกรณ์นิรภัย", label: "สลักนิรภัย (Safety Pin)", desc: "เสียบอยู่คาที่" },
  { key: "tamper_seal_ok", group: "อุปกรณ์นิรภัย", label: "ซีลตะกั่ว/พลาสติก (Tamper Seal)", desc: "รัดสลักไว้ ไม่มีรอยขาด" },
];

function QrScannerDialog({ open, onOpenChange, onResult }: { open: boolean; onOpenChange: (open: boolean) => void; onResult: (data: string) => boolean }) {
  const onResultRef = useRef(onResult);
  const onOpenChangeRef = useRef(onOpenChange);
  onResultRef.current = onResult;
  onOpenChangeRef.current = onOpenChange;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let scanner: Html5Qrcode | null = null;
    let started = false;
    let lastDecodedText = "";

    const startScanner = async () => {
      // รอให้ element ถูก render ขึ้นจริงก่อน (Dialog บางครั้ง mount ช้ากว่า effect)
      let el: HTMLElement | null = null;
      for (let i = 0; i < 50 && !cancelled; i++) {
        el = document.getElementById("qr-reader-fire");
        if (el) break;
        await new Promise((r) => setTimeout(r, 100));
      }
      if (cancelled || !el) {
        if (!cancelled) {
          toast.error("เปิดกล้องหลังไม่สำเร็จ กรุณาลองอีกครั้ง");
          onOpenChangeRef.current(false);
        }
        return;
      }
      try {
        scanner = new Html5Qrcode("qr-reader-fire");
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (text) => {
            if (cancelled || text === lastDecodedText) return;
            lastDecodedText = text;
            if (!onResultRef.current(text)) return;
            cancelled = true;
            onOpenChangeRef.current(false);
          },
          () => {},
        );
        started = true;
        if (cancelled) {
          await scanner.stop();
          scanner.clear();
        }
      } catch {
        if (!cancelled) {
          toast.error("เปิดกล้องหลังไม่สำเร็จ กรุณาอนุญาตการใช้กล้องแล้วลองอีกครั้ง");
          onOpenChangeRef.current(false);
        }
      }
    };

    void startScanner();
    return () => {
      cancelled = true;
      if (started && scanner?.isScanning) {
        void scanner.stop().then(() => scanner?.clear()).catch(() => {});
      }
    };
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader><DialogTitle>สแกน QR Code ถังดับเพลิง</DialogTitle></DialogHeader>
        <div id="qr-reader-fire" className="w-full overflow-hidden rounded-xl" />
      </DialogContent>
    </Dialog>
  );
}

export default function FireCheck() {
  const { user, profile } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [locationId, setLocationId] = useState("");
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedCheck, setSelectedCheck] = useState<any>(null);
  const [monthlyDetailFilter, setMonthlyDetailFilter] = useState<"all" | "normal" | "abnormal" | null>(null);
  
  const [inspection, setInspection] = useState<InspectionDetails>({ ...defaultInspection });
  const [notes, setNotes] = useState("");
  const [filterResult, setFilterResult] = useState("all");
  const [filterPeriod, setFilterPeriod] = useState("all");
  const [customFrom, setCustomFrom] = useState<Date | undefined>();
  const [customTo, setCustomTo] = useState<Date | undefined>();
  const [issueDialog, setIssueDialog] = useState<any>(null);
  const [issueNotes, setIssueNotes] = useState("");
  const [issueSaving, setIssueSaving] = useState(false);

  // สเตตัสควบคุมป๊อปอัพรายชื่อค้างตรวจและการกดซิงค์แบบประหยัด IO
  const [showUncheckedModal, setShowUncheckedModal] = useState(false);
  const [manualTrigger, setManualTrigger] = useState(0);

  // ข้อมูลจุดติดตั้งระบบสายน้ำดับเพลิง 8 จุดหลัก
  const fireHosePoints = [
    { id: 1, location: "ข้างห้องเวชกรรมฟื้นฟู", qty: 1 },
    { id: 2, location: "กลุ่มการพยาบาล (อาคารศรีศิริฯ)", qty: 1 },
    { id: 3, location: "ข้างอาคารแพทย์แผนไทย", qty: 1 },
    { id: 4, location: "อาคารคลังยา", qty: 1 },
    { id: 5, location: "ตึกผู้ป่วยในชาย", qty: 1 },
    { id: 6, location: "ตึกผู้ป่วยในหญิง", qty: 1 },
    { id: 7, location: "คลินิกพิเศษ เบอร์ 27", qty: 1 },
    { id: 8, location: "ห้องเก็บเงิน 88", qty: 1 }
  ];

  const { data: locations } = useQuery({
    queryKey: ["fire-locations"],
    queryFn: async () => { const { data } = await supabase.from("fire_extinguisher_locations").select("*").order("name"); return data || []; },
  });

  const selectedLocation = useMemo(() => locations?.find((l) => l.id === locationId), [locations, locationId]);

  const { data: checks } = useQuery<any[], Error, any[]>({
    queryKey: ["fire-checks"],
    queryFn: async () => {
      const { data, error } = await supabase.from("fire_extinguisher_checks").select("*").order("checked_at", { ascending: false }).limit(200);
      if (error) { console.error("fire-checks error", error); return []; }
      if (!data) return [];
      const locIds = [...new Set(data.map((c: any) => c.location))];
      const { data: locs } = await supabase.from("fire_extinguisher_locations").select("id, name, building, floor").in("id", locIds.length > 0 ? locIds : ["__none__"]);
      const locMap = Object.fromEntries((locs || []).map((l: any) => [l.id, l.name]));
      return data.map((c: any) => ({ ...c, location_name: locMap[c.location] || c.location }));
    },
    staleTime: 60000,
  });

  const monthStart = startOfMonth(new Date());
  const monthStartIso = monthStart.toISOString();
  const nextMonthStartIso = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 1).toISOString();
  const { data: monthlyChecks = [], isLoading: isMonthlyChecksLoading } = useQuery<any[], Error, any[]>({
    queryKey: ["fire-monthly-checks", monthStartIso],
    queryFn: async () => {
      const pageSize = 1000;
      const records: any[] = [];
      for (let offset = 0; ; offset += pageSize) {
        const { data, error } = await supabase
          .from("fire_extinguisher_checks")
          .select("*")
          .gte("checked_at", monthStartIso)
          .lt("checked_at", nextMonthStartIso)
          .order("checked_at", { ascending: false })
          .order("id", { ascending: false })
          .range(offset, offset + pageSize - 1);
        if (error) throw error;
        const page = data || [];
        records.push(...page);
        if (page.length < pageSize) break;
      }
      return records;
    },
    staleTime: 60000,
  });

  const { data: locationChecks = [], isLoading: isLocationChecksLoading } = useQuery<any[], Error, any[]>({
    queryKey: ["fire-checks-location", locationId],
    enabled: !!locationId,
    queryFn: async () => {
      const { data, error } = await supabase.from("fire_extinguisher_checks").select("*").eq("location", locationId).order("checked_at", { ascending: false }).limit(50);
      if (error) { throw error; }
      return data || [];
    },
    staleTime: 60000,
  });

// ระบบดึงไอดีถังที่ผ่านการตรวจในเดือนนี้ แบบคุ้มครอง IO Budget และปลดล็อกให้รีเฟรชแมนนวลได้ทันที
  const { data: monthlyCheckedIds = [], refetch: refetchMonthlyRecords, isFetching: isSyncing } = useQuery({
    queryKey: ["fire-monthly-checked-ids", manualTrigger],
    queryFn: async () => {
      const startOfMonthDate = startOfMonth(new Date());
      const { data, error } = await supabase
        .from("fire_extinguisher_checks")
        .select("location")
        .gte("checked_at", startOfMonthDate.toISOString());

      if (error) throw error;
      const ids = [...new Set((data || []).map((c: any) => c.location))];
      
      localStorage.setItem("fire_extinguisher_last_sync", new Date().toLocaleString("th-TH"));
      localStorage.setItem("fire_check_cached_ids", JSON.stringify(ids));
      return ids;
    },
    initialData: () => {
      try {
        const cached = localStorage.getItem("fire_check_cached_ids");
        return cached ? JSON.parse(cached) : [];
      } catch {
        return [];
      }
    },
    // แก้ไขจุดนี้: ปลดล็อกเงื่อนไขเพื่อให้ปุ่มรีเฟรชแมนนวลสามารถทำงานดึงข้อมูลใหม่ได้เสมอเมื่อผู้ใช้ต้องการ
    enabled: (() => {
      // ถ้านี่เป็นการกดปุ่มรีเฟรชด้วยมือ (manualTrigger เปลี่ยนค่า) ให้ทำงานทันที
      if (manualTrigger > 0) return true;

      const today = new Date();
      const lastSync = localStorage.getItem("fire_extinguisher_last_sync");
      const cachedData = localStorage.getItem("fire_check_cached_ids");

      // เงื่อนไขอัตโนมัติประจำวันที่ 15
      if (today.getDate() === 15 && (!lastSync || !lastSync.includes(format(today, "d/M/yyyy")))) {
        return true;
      }
      // หากไม่มีข้อมูลแคชเลย ให้ดึงข้อมูลครั้งแรก
      if (!lastSync || !cachedData) return true;
      
      return false;
    })(),
  });

  // คำนวณหาถังดับเพลิงที่ตกหล่นยังไม่ได้ตรวจสอบ (คำนวณฝั่ง Client ประหยัดงบ)
  const uncheckedTanks = useMemo(() => {
    if (!locations) return [];
    const checkedSet = new Set(monthlyCheckedIds);
    return locations.filter((loc) => !checkedSet.has(loc.id));
  }, [locations, monthlyCheckedIds]);

  const handleManualRefresh = async () => {
    setManualTrigger(prev => prev + 1);
    await refetchMonthlyRecords();
    toast.success("อัปเดตสถานะการตรวจค้างประจำเดือนเรียบร้อย");
  };

  const allOkInspection = (d: InspectionDetails) => Object.values(d).every(Boolean);

  const monthlyLatestChecks = useMemo(() => {
    return getLatestFireCheckPerExtinguisher(monthlyChecks).map((check: any) => {
      const location = locations?.find((item) => item.id === check.location);
      return {
        ...check,
        location_name: location?.name || check.location,
        location_building: location?.building || null,
        location_floor: location?.floor || null,
      };
    });
  }, [monthlyChecks, locations]);

  const monthlySummary = useMemo(() => {
    const normal = monthlyLatestChecks.filter(isFireCheckNormal).length;
    return {
      total: monthlyLatestChecks.length,
      normal,
      abnormal: monthlyLatestChecks.length - normal,
    };
  }, [monthlyLatestChecks]);

  const monthlyDetailChecks = useMemo(() => {
    if (monthlyDetailFilter === "normal") return monthlyLatestChecks.filter(isFireCheckNormal);
    if (monthlyDetailFilter === "abnormal") return monthlyLatestChecks.filter((check) => !isFireCheckNormal(check));
    return monthlyLatestChecks;
  }, [monthlyLatestChecks, monthlyDetailFilter]);

  const createCheck = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("ไม่ได้เข้าสู่ระบบ");
      const pressureOk = inspection.gauge_green;
      const conditionOk = inspection.body_ok && inspection.hose_ok && inspection.handle_ok;
      const { data: inserted, error } = await supabase.from("fire_extinguisher_checks").insert({
        location: locationId,
        pressure_ok: pressureOk,
        condition_ok: conditionOk,
        notes: notes || null,
        department_id: profile?.department_id,
        checked_by: user.id,
        inspection_details: inspection as any,
        inspector_name: profile?.full_name || null,
      }).select("id").single();
      if (error) throw error;

      if (hasFireCheckAnomaly(pressureOk, conditionOk)) {
        await createAutoIssue({
          sourceModule: "FireCheck",
          sourceId: inserted?.id || null,
          title: `พบปัญหาถังดับเพลิงที่ ${selectedLocation?.name || locationId}`,
          description: `ผลตรวจถังดับเพลิง: ${pressureOk ? "แรงดันปกติ" : "แรงดันผิดปกติ"}, ${conditionOk ? "สภาพทั่วไปปกติ" : "มีรายการผิดปกติ"}` + (notes ? `\nหมายเหตุ: ${notes}` : ""),
          severity: getIssueSeverity("FireCheck", { score: 0 }),
          department: profile?.department_id || undefined,
          createdBy: user.id,
        });
      }
    },
    onSuccess: () => {
      toast.success("บันทึกการตรวจถังดับเพลิงสำเร็จ");
      queryClient.invalidateQueries({ queryKey: ["fire-checks"] });
      queryClient.invalidateQueries({ queryKey: ["fire-checks-summary"] });
      queryClient.invalidateQueries({ queryKey: ["fire-monthly-checks"] });
      // บันทึกและรีเฟรชประวัติค้างตรวจหลังกดเซฟใหม่ทันทีเพื่อความแม่นยำ
      if (locationId) {
        const currentCached = JSON.parse(localStorage.getItem("fire_check_cached_ids") || "[]");
        if (!currentCached.includes(locationId)) {
          currentCached.push(locationId);
          localStorage.setItem("fire_check_cached_ids", JSON.stringify(currentCached));
          setManualTrigger(prev => prev + 1);
        }
      }
      setShowForm(false); setLocationId(""); setNotes(""); setInspection({ ...defaultInspection });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const toggleItem = (key: keyof InspectionDetails) => { setInspection((prev) => ({ ...prev, [key]: !prev[key] })); };

  const deleteCheck = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("fire_extinguisher_checks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("ลบสำเร็จ");
      queryClient.invalidateQueries({ queryKey: ["fire-checks"] });
      setSelectedCheck(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const groups = inspectionItems.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {} as Record<string, typeof inspectionItems>);

  const groupIcons: Record<string, string> = { "สภาพภายนอก": "1", "มาตรวัดความดัน": "2", "อุปกรณ์นิรภัย": "3" };

  return (
    <div className="space-y-4 pb-6">
      <PageHeader title="ตรวจถังดับเพลิง" subtitle="บันทึกและตรวจสอบสภาพถังดับเพลิง">
        <Button size="sm" variant="outline" className="rounded-2xl text-xs h-9 border-primary/30 text-primary" onClick={() => {
          const filtered = checks?.filter((c: any) => {
            const details: InspectionDetails | null = c.inspection_details;
            const allOk = details ? allOkInspection(details) : (c.pressure_ok && c.condition_ok);
            if (filterResult === "ok" && !allOk) return false;
            if (filterResult === "fail" && allOk) return false;
            return true;
          }) || [];
          exportToExcel(filtered.map((c: any) => {
            const details: InspectionDetails | null = c.inspection_details;
            const allOk = details ? allOkInspection(details) : (c.pressure_ok && c.condition_ok);
            return {
              "วันที่/เวลา": new Date(c.checked_at).toLocaleString("th-TH"),
              "ตำแหน่ง": c.location_name || c.location,
              "ผู้ตรวจ": c.inspector_name || "-",
              "ผลตรวจรวม": allOk ? "ปกติ" : "พบปัญหา",
              "ตัวถัง": details ? (details.body_ok ? "ปกติ" : "ผิดปกติ") : "-",
              "สายฉีด": details ? (details.hose_ok ? "ปกติ" : "ผิดปกติ") : "-",
              "คันบีบและไกกด": details ? (details.handle_ok ? "ปกติ" : "ผิดปกติ") : "-",
              "เข็มวัด": details ? (details.gauge_green ? "ปกติ" : "ผิดปกติ") : "-",
              "สลักนิรภัย": details ? (details.safety_pin_ok ? "ปกติ" : "ผิดปกติ") : "-",
              "ซีลจัดยึด": details ? (details.tamper_seal_ok ? "ปกติ" : "ผิดปกติ") : "-",
              "หมายเหตุ": c.notes || "-",
            };
          }), "fire-check", "ตรวจถังดับเพลิง");
          toast.success("ส่งออก Excel สำเร็จ");
        }}>Excel</Button>
        <Button size="sm" className="rounded-2xl h-10 gap-1.5 border border-white/30 bg-gradient-to-r from-blue-600 to-cyan-500 font-bold text-white shadow-md hover:brightness-110" onClick={() => setScannerOpen(true)}>
          <QrCode className="h-4 w-4" /> สแกน QR ตรวจ
        </Button>
      </PageHeader>

      <QrScannerDialog open={scannerOpen} onOpenChange={setScannerOpen} onResult={(data) => {
        const loc = locations?.find((l) => l.id === data || l.qr_code_data === data);
        if (!loc) {
          toast.error("ไม่พบถังดับเพลิงในระบบ");
          return false;
        }
        setLocationId(loc.id);
        setInspection({ ...defaultInspection });
        setNotes("");
        setShowForm(true);
        toast.success(`เลือกตำแหน่ง: ${loc.name}`);
        return true;
      }} />

      <div className="grid gap-3 md:grid-cols-3">
        <button
          type="button"
          aria-label={`ดูรายละเอียดถังดับเพลิงที่ตรวจแล้ว ${monthlySummary.total} ถัง เดือน ${format(monthStart, "MMMM yyyy", { locale: th })}`}
          onClick={() => setMonthlyDetailFilter("all")}
          className="group block w-full rounded-3xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <Card className="h-full rounded-3xl border border-border/50 shadow-card transition-colors group-hover:border-primary/40 group-hover:bg-primary/[0.02]">
            <CardHeader className="pb-0"><CardTitle className="text-sm font-semibold">ตรวจแล้วเดือนนี้</CardTitle></CardHeader>
            <CardContent className="pt-0">
              <p className="text-3xl font-extrabold">{isMonthlyChecksLoading ? "…" : monthlySummary.total}</p>
              <p className="mt-2 text-sm text-muted-foreground">ถังที่ตรวจในเดือน {format(monthStart, "MMMM yyyy", { locale: th })} · แตะเพื่อดูรายชื่อ</p>
            </CardContent>
          </Card>
        </button>
        <button
          type="button"
          aria-label={`ดูรายละเอียดถังดับเพลิงผลปกติ ${monthlySummary.normal} ถัง`}
          onClick={() => setMonthlyDetailFilter("normal")}
          className="group block w-full rounded-3xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <Card className="h-full rounded-3xl border border-border/50 shadow-card transition-colors group-hover:border-emerald-300 group-hover:bg-emerald-50/40">
            <CardHeader className="pb-0"><CardTitle className="text-sm font-semibold">ผลปกติ</CardTitle></CardHeader>
            <CardContent className="pt-0">
              <p className="text-3xl font-extrabold text-emerald-700">{isMonthlyChecksLoading ? "…" : monthlySummary.normal}</p>
              <p className="mt-2 text-sm text-muted-foreground">ถังผลตรวจล่าสุดปกติ · แตะเพื่อดูรายละเอียด</p>
            </CardContent>
          </Card>
        </button>
        <button
          type="button"
          aria-label={`ดูรายละเอียดถังดับเพลิงที่พบปัญหา ${monthlySummary.abnormal} ถัง`}
          onClick={() => setMonthlyDetailFilter("abnormal")}
          className="group block w-full rounded-3xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2"
        >
          <Card className="h-full rounded-3xl border border-border/50 shadow-card transition-colors group-hover:border-destructive/30 group-hover:bg-destructive/[0.02]">
            <CardHeader className="pb-0"><CardTitle className="text-sm font-semibold">พบปัญหา</CardTitle></CardHeader>
            <CardContent className="pt-0">
              <p className="text-3xl font-extrabold text-destructive">{isMonthlyChecksLoading ? "…" : monthlySummary.abnormal}</p>
              <p className="mt-2 text-sm text-muted-foreground">ถังผลตรวจล่าสุดผิดปกติ · แตะเพื่อดูรายละเอียด</p>
            </CardContent>
          </Card>
        </button>
      </div>

      {/* เพิ่มส่วนการ์ดเช็กความคืบหน้าค้างตรวจประจำเดือน พร้อมปุ่มแมนนวลซิงค์ */}
      {uncheckedTanks.length > 0 ? (
        <Card 
          className="border border-amber-200 bg-amber-50 rounded-3xl shadow-sm cursor-pointer hover:bg-amber-100/70 transition-all"
          onClick={() => setShowUncheckedModal(true)}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-100 text-amber-800 rounded-2xl">
                <AlertTriangle className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <p className="text-sm font-bold text-amber-900">พบถังดับเพลิงยังไม่ได้ตรวจประจำเดือนนี้!</p>
                <p className="text-xs text-amber-700 font-medium">ค้างตรวจอีก {uncheckedTanks.length} ถัง (ดึงข้อมูล: {localStorage.getItem("fire_extinguisher_last_sync") || "ครั้งแรก"})</p>
              </div>
            </div>
            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleManualRefresh} 
                disabled={isSyncing}
                className="h-9 w-9 rounded-xl hover:bg-amber-200 text-amber-800"
                title="รีเฟรชอัปเดตข้อมูล"
              >
                <RefreshCw className={cn("h-4 w-4", isSyncing && "animate-spin")} />
              </Button>
              <Badge className="bg-amber-600 hover:bg-amber-700 rounded-xl px-3 py-1 text-xs">ดูรายชื่อ</Badge>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border border-emerald-200 bg-emerald-50 rounded-3xl shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-2xl">
                <CheckCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-emerald-900">ยอดเยี่ยม! ตรวจครบถังดับเพลิงทุกจุดแล้ว</p>
                <p className="text-xs text-emerald-700 font-medium">ประจำเดือนนี้ไม่มีรายการค้างตรวจสอบ</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleManualRefresh} 
              disabled={isSyncing}
              className="h-9 w-9 rounded-xl hover:bg-emerald-200 text-emerald-800"
              title="รีเฟรชอัปเดตข้อมูล"
            >
              <RefreshCw className={cn("h-4 w-4", isSyncing && "animate-spin")} />
            </Button>
          </CardContent>
        </Card>
      )}

      {/* ================= ปรับปรุงใหม่: Card ข้อมูลถังและสายน้ำดับเพลิง โทนสีอ่อนและไล่เฉดมีมิติ ================= */}
      <div className="space-y-4">
        {/* สรุปข้อมูลถังดับเพลิงทั้งหมด */}
        <Card className="shadow-sm border border-rose-100 bg-gradient-to-br from-rose-50/50 via-white to-orange-50/20 rounded-3xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-rose-100/50 via-rose-50/30 to-transparent border-b border-rose-100/40 py-3 px-5">
            <CardTitle className="text-xs sm:text-sm font-bold text-rose-900 flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 rounded-xl bg-rose-500 text-white shadow-sm shadow-rose-200">
                <Flame className="h-3.5 w-3.5" />
              </span>
              สรุปข้อมูลถังดับเพลิงทั้งหมด
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 bg-white px-6 py-3 rounded-2xl border border-rose-100 shadow-sm w-full sm:w-auto justify-center sm:justify-start">
              <span className="text-xs font-bold text-slate-500">จำนวนถังรวม:</span>
              <span className="text-3xl font-black bg-gradient-to-r from-rose-600 to-orange-600 bg-clip-text text-transparent">88</span>
              <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-lg">ถัง</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-center sm:justify-end text-xs">
              <div className="flex items-center gap-2 bg-white/90 border border-red-100 px-4 py-2.5 rounded-xl shadow-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block animate-pulse"></span>
                <span className="text-slate-600 font-medium">สีแดง:</span>
                <span className="font-bold text-red-700 text-sm">47 ถัง</span>
              </div>
              <div className="flex items-center gap-2 bg-white/90 border border-emerald-100 px-4 py-2.5 rounded-xl shadow-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                <span className="text-slate-600 font-medium">สีเขียว:</span>
                <span className="font-bold text-emerald-700 text-sm">40 ถัง</span>
              </div>
              <div className="flex items-center gap-2 bg-white/90 border border-slate-200 px-4 py-2.5 rounded-xl shadow-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block"></span>
                <span className="text-slate-600 font-medium">สีบรอนซ์:</span>
                <span className="font-bold text-slate-700 text-sm">1 ถัง</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* รายละเอียดระบบสายน้ำดับเพลิง */}
        <Card className="shadow-sm border border-blue-100 bg-gradient-to-br from-blue-50/50 via-white to-sky-50/20 rounded-3xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-blue-100/50 via-blue-50/30 to-transparent border-b border-blue-100/40 py-3 px-5 flex flex-row justify-between items-center">
            <CardTitle className="text-xs sm:text-sm font-bold text-blue-900 flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-200">
                <ShieldAlert className="h-3.5 w-3.5" />
              </span>
              รายละเอียดระบบสายน้ำดับเพลิง
            </CardTitle>
            <Badge variant="secondary" className="bg-blue-600 hover:bg-blue-600 text-white font-bold text-[10px] rounded-full px-3 py-1 shadow-sm shadow-blue-100">
              สายยาว 20 เมตร
            </Badge>
          </CardHeader>
          <CardContent className="p-5">
            <div className="mb-3 text-xs font-bold text-slate-600 flex items-center gap-2 bg-white w-fit px-3 py-1.5 rounded-xl border border-blue-100/50 shadow-sm">
              <CheckCircle className="h-4 w-4 text-emerald-500" /> 
              <span>จุดติดตั้งในอาคารทั้งหมด</span>
              <span className="text-blue-700 font-black text-base ml-0.5">8</span> 
              <span className="text-slate-400 font-normal">จุด</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
              {fireHosePoints.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-2xl bg-white/80 border border-blue-50/60 hover:border-blue-200 hover:bg-white text-xs shadow-sm transition-all duration-200">
                  <div className="flex items-center gap-2.5 truncate">
                    <span className="flex items-center justify-center w-5 h-5 rounded-lg bg-gradient-to-br from-blue-500 to-sky-600 text-white font-bold text-[10px] shadow-sm shrink-0">
                      {item.id}
                    </span>
                    <span className="text-slate-700 font-semibold truncate">{item.location}</span>
                  </div>
                  <span className="font-extrabold text-blue-700 shrink-0 bg-blue-50/60 px-2 py-0.5 rounded-lg border border-blue-100/40 text-[11px]">
                    {item.qty} จุด
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      {/* ================= สิ้นสุดส่วนปรับปรุง Card ข้อมูล ================= */}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="flex max-h-[90dvh] max-w-2xl flex-col gap-0 overflow-hidden rounded-2xl p-0">
          <DialogHeader className="shrink-0 border-b px-5 py-4">
            <DialogTitle>บันทึกผลตรวจถังดับเพลิง</DialogTitle>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          <div className="space-y-4 animate-slide-up">
          {/* Fire extinguisher location */}
          <Card className="border border-border/50 shadow-elevated rounded-2xl">
            <CardContent className="pt-5 space-y-3">
              <Label className="font-bold text-base">ตำแหน่งถังดับเพลิง</Label>
              {!locationId ? (
                <>
                  <Popover open={locationOpen} onOpenChange={setLocationOpen}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" role="combobox" className="w-full justify-between font-normal h-12 rounded-2xl">
                        {selectedLocation ? selectedLocation.name : "ค้นหาตำแหน่ง..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                      <Command>
                        <CommandInput placeholder="พิมพ์ค้นหาตำแหน่ง..." />
                        <CommandList>
                          <CommandEmpty>ไม่พบตำแหน่ง</CommandEmpty>
                          <CommandGroup>
                            {locations?.map((loc) => (
                              <CommandItem key={loc.id} value={loc.name} onSelect={() => { setLocationId(loc.id); setLocationOpen(false); }}>
                                <Check className={`mr-2 h-4 w-4 ${locationId === loc.id ? "opacity-100" : "opacity-0"}`} />
                                <div>
                                  <p className="text-sm">{loc.name}</p>
                                  {loc.floor && <p className="text-xs text-muted-foreground">{loc.building} - {loc.floor}</p>}
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </>
              ) : (
                <div className="flex items-center justify-between rounded-2xl bg-primary/10 p-4">
                  <div>
                    <p className="font-semibold text-foreground">{selectedLocation?.name}</p>
                    {selectedLocation?.building && <p className="text-sm text-muted-foreground">{selectedLocation.building} - {selectedLocation.floor}</p>}
                  </div>
                  <Button variant="outline" size="sm" className="rounded-2xl" onClick={() => setLocationId("")}>เปลี่ยน</Button>
                </div>
              )}
            </CardContent>
          </Card>

          {locationId && (
            <Card className="border border-border/50 shadow-card rounded-2xl bg-slate-50">
              <CardContent className="p-4 md:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase tracking-[0.18em] text-slate-500">ประวัติจุดสแกน</p>
                    <p className="text-lg font-semibold text-slate-900">{selectedLocation?.name || locationId}</p>
                    <p className="text-sm text-slate-600 mt-1">แสดงประวัติการตรวจถังดับเพลิงของตำแหน่งนี้อย่างรวดเร็ว</p>
                  </div>
                  <div className="rounded-3xl bg-white border border-slate-200 px-4 py-3 text-center shadow-sm">
                    <p className="text-2xl font-bold text-slate-900">{isLocationChecksLoading ? "..." : locationChecks.length}</p>
                    <p className="text-xs text-slate-500">รายการล่าสุด</p>
                  </div>
                </div>
                {isLocationChecksLoading ? (
                  <p className="mt-3 text-sm text-slate-600">กำลังโหลดประวัติ...</p>
                ) : locationChecks.length > 0 ? (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {locationChecks.slice(0, 3).map((item: any) => (
                      <div key={item.id} className="rounded-2xl bg-white border border-slate-200 p-3 shadow-sm">
                        <p className="text-sm font-semibold text-slate-900">{format(new Date(item.checked_at), "d MMM HH:mm", { locale: th })}</p>
                        <Badge variant={item.pressure_ok && item.condition_ok ? "default" : "destructive"} className="mt-2 rounded-full px-2 py-1 text-[11px]">
                          {item.pressure_ok && item.condition_ok ? "ปกติ" : "พบปัญหา"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-600">ยังไม่มีประวัติการตรวจของตำแหน่งนี้</p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Inspector - Auto filled */}
          <Card className="border border-border/50 shadow-elevated rounded-2xl">
            <CardContent className="pt-5 space-y-3">
              <Label className="font-bold text-base">ผู้ตรวจสอบ</Label>
              <div className="rounded-2xl bg-primary/10 p-4">
                <p className="font-semibold text-foreground">{profile?.full_name || "ผู้ใช้งาน"}</p>
                <p className="text-xs text-muted-foreground">กรอกอัตโนมัติจากบัญชีผู้ใช้</p>
              </div>
            </CardContent>
          </Card>

          {Object.entries(groups).map(([groupName, items]) => (
            <Card key={groupName} className="border border-border/50 shadow-elevated rounded-2xl">
              <CardHeader className="pb-2 pt-4 px-5">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">{groupIcons[groupName]}</span>
                  {groupName}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 px-5 pb-5">
                {items.map((item) => (
                  <div key={item.key} className={`flex items-center justify-between rounded-2xl p-4 transition-colors ${inspection[item.key] ? "bg-muted/50" : "bg-destructive/10 border border-destructive/30"}`}>
                    <div className="flex-1 mr-3">
                      <p className="text-sm font-semibold">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch checked={inspection[item.key]} onCheckedChange={() => toggleItem(item.key)} />
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}

          <Card className="border border-border/50 shadow-elevated rounded-2xl">
            <CardContent className="pt-5 space-y-3">
              <Label className="font-bold text-base">หมายเหตุ</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ข้อสังเกตเพิ่มเติม..." rows={2} className="rounded-2xl" />
            </CardContent>
          </Card>

          </div>
          </div>
          <div className="shrink-0 border-t bg-background px-4 py-3">
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-sm font-bold">ผลตรวจรวม</span>
              <Badge variant={allOkInspection(inspection) ? "default" : "destructive"} className="rounded-xl">
                {allOkInspection(inspection) ? "ปกติทุกรายการ" : `พบปัญหา ${Object.values(inspection).filter(v => !v).length} รายการ`}
              </Badge>
            </div>
            <Button className="h-12 w-full rounded-2xl text-base font-bold" onClick={() => createCheck.mutate()} disabled={createCheck.isPending || !locationId}>
              {createCheck.isPending ? "กำลังบันทึก..." : "บันทึกผลตรวจ"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Card className="border border-border/50 shadow-card rounded-2xl">
        <CardContent className="p-4 space-y-2">
          <div className="flex flex-wrap gap-2">
            <Select value={filterResult} onValueChange={setFilterResult}>
              <SelectTrigger className="h-10 text-sm w-28 rounded-2xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทุกผลตรวจ</SelectItem>
                <SelectItem value="ok">ปกติ</SelectItem>
                <SelectItem value="fail">พบปัญหา</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterPeriod} onValueChange={setFilterPeriod}>
              <SelectTrigger className="h-10 text-sm w-28 rounded-2xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทั้งหมด</SelectItem>
                <SelectItem value="day">วันนี้</SelectItem>
                <SelectItem value="week">สัปดาห์นี้</SelectItem>
                <SelectItem value="month">เดือนนี้</SelectItem>
                <SelectItem value="custom">เลือกวันที่</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {filterPeriod === "custom" && (
            <div className="flex flex-wrap gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className={cn("text-sm h-10 w-40 justify-start rounded-2xl", !customFrom && "text-slate-500")}>
                    {customFrom ? format(customFrom, "d MMM yy", { locale: th }) : "วันเริ่มต้น"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={customFrom} onSelect={setCustomFrom} disabled={(d) => d > new Date()} initialFocus className={cn("p-3 pointer-events-auto")} />
                </PopoverContent>
              </Popover>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className={cn("text-sm h-10 w-40 justify-start rounded-2xl", !customTo && "text-slate-500")}>
                    {customTo ? format(customTo, "d MMM yy", { locale: th }) : "วันสิ้นสุด"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={customTo} onSelect={setCustomTo} disabled={(d) => d > new Date() || (customFrom ? d < customFrom : false)} initialFocus className={cn("p-3 pointer-events-auto")} />
                </PopoverContent>
              </Popover>
            </div>
          )}
        </CardContent>
      </Card>

      {/* History - Table */}
      <Card className="bg-white rounded-3xl shadow-lg border border-slate-200 overflow-hidden">
        <CardContent className="p-4 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">ประวัติการตรวจถังดับเพลิง</h3>
              <p className="text-sm text-slate-500">แสดงข้อมูลแบบตาราง อ่านง่าย คล้ายกับประวัติบันทึกมิเตอร์</p>
            </div>
            <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs uppercase tracking-[0.08em]">{checks?.length ?? 0} รายการ</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200 bg-slate-50">
                  <th className="text-left py-3 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">วันที่ / เวลา</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">ตำแหน่ง</th>
                  <th className="text-center py-3 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">ผลการตรวจ</th>
                  <th className="text-center py-3 px-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">ตัวถัง</th>
                  <th className="text-center py-3 px-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">สายฉีด</th>
                  <th className="text-center py-3 px-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">คันบีบ</th>
                  <th className="text-center py-3 px-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">เข็มวัด</th>
                  <th className="text-center py-3 px-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">สลัก</th>
                  <th className="text-center py-3 px-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">ซีล</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">ผู้ตรวจ</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">หมายเหตุ</th>
                </tr>
              </thead>
              <tbody>
                {checks?.filter((c: any) => {
                  const details: InspectionDetails | null = c.inspection_details;
                  const allOk = details ? allOkInspection(details) : (c.pressure_ok && c.condition_ok);
                  if (filterResult === "ok" && !allOk) return false;
                  if (filterResult === "fail" && allOk) return false;
                  const created = new Date(c.checked_at);
                  const now = new Date();
                  if (filterPeriod === "day" && created < startOfDay(now)) return false;
                  if (filterPeriod === "week" && created < startOfWeek(now, { weekStartsOn: 1 })) return false;
                  if (filterPeriod === "month" && created < startOfMonth(now)) return false;
                  if (filterPeriod === "custom" && customFrom && customTo) {
                    if (created < startOfDay(customFrom) || created > new Date(startOfDay(customTo).getTime() + 86400000 - 1)) return false;
                  }
                  return true;
                }).map((c: any, i: number) => {
                  const details: InspectionDetails | null = c.inspection_details;
                  const allOk = details ? allOkInspection(details) : (c.pressure_ok && c.condition_ok);
                  const failCount = details ? Object.values(details).filter(v => !v).length : 0;
                  const Mark = ({ ok }: { ok: boolean | undefined }) => details ? (
                    <span className={cn("inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-bold", ok ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700")} title={ok ? "ปกติ" : "ผิดปกติ"}>
                      {ok ? "✓" : "✕"}
                    </span>
                  ) : <span className="text-slate-400">-</span>;
                  return (
                    <tr key={c.id} className={`${i % 2 === 0 ? "bg-white" : "bg-slate-50"} hover:bg-slate-100 transition-colors cursor-pointer`} onClick={() => setSelectedCheck(c)}>
                      <td className="py-3 px-3 text-xs text-slate-700 font-medium whitespace-nowrap">{format(new Date(c.checked_at), "d MMM yy HH:mm", { locale: th })}</td>
                      <td className="py-3 px-3 text-sm font-semibold text-slate-900">{c.location_name || c.location}</td>
                      <td className="py-3 px-3 text-center">
                        <Badge className={cn(
                          "rounded-full px-3 py-1 text-[11px] font-semibold",
                          allOk ? "bg-[#a3e9a4] text-slate-900 border-transparent" : "bg-[#f69988] text-slate-900 border-transparent"
                        )}>
                          {allOk ? "ปกติ" : `พบปัญหา ${failCount}`}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-center"><Mark ok={details?.body_ok} /></td>
                      <td className="py-3 px-2 text-center"><Mark ok={details?.hose_ok} /></td>
                      <td className="py-3 px-2 text-center"><Mark ok={details?.handle_ok} /></td>
                      <td className="py-3 px-2 text-center"><Mark ok={details?.gauge_green} /></td>
                      <td className="py-3 px-2 text-center"><Mark ok={details?.safety_pin_ok} /></td>
                      <td className="py-3 px-2 text-center"><Mark ok={details?.tamper_seal_ok} /></td>
                      <td className="py-3 px-3 text-sm text-slate-700">{c.inspector_name || "-"}</td>
                      <td className="py-3 px-3 text-sm text-slate-600">{c.notes ? c.notes.substring(0, 60) + (c.notes.length > 60 ? "..." : "") : "-"}</td>
                    </tr>
                  );
                })}
                {(!checks || checks.length === 0) && (
                  <tr>
                    <td colSpan={11} className="py-10 text-center text-sm text-slate-500">ยังไม่มีบันทึกการตรวจ</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* ป๊อปอัพ (Modal) แสดงรายชื่อถังดับเพลิงที่ค้างตรวจ */}
      <Dialog open={showUncheckedModal} onOpenChange={setShowUncheckedModal}>
        <DialogContent className="rounded-3xl max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2 text-amber-900">
              <XCircle className="h-5 w-5 text-amber-600" />
              รายชื่อถังดับเพลิงค้างตรวจประจำเดือน
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2 mt-2">
            <p className="text-xs text-muted-foreground pb-2 border-b">
              เป้าหมาย: ต้องเข้าทำการตรวจสอบให้ครบถังภายในศุกร์สัปดาห์ที่ 2 ของเดือน
            </p>
            <div className="space-y-1.5 max-h-[50vh] overflow-y-auto pr-1">
              {uncheckedTanks.map((tank: any, index: number) => (
                <div key={tank.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground font-mono w-5 text-center">{index + 1}</span>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{tank.name || "ถังดับเพลิง"}</p>
                      {tank.building && <p className="text-[10px] text-muted-foreground">{tank.building} - {tank.floor}</p>}
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-[10px] rounded-lg bg-amber-100 text-amber-800 border-0">
                    ค้างตรวจ
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={monthlyDetailFilter !== null} onOpenChange={(open) => { if (!open) setMonthlyDetailFilter(null); }}>
        <DialogContent className="flex max-h-[85dvh] max-w-2xl flex-col gap-0 overflow-hidden rounded-3xl p-0">
          <DialogHeader className="shrink-0 border-b px-5 py-4">
            <DialogTitle className="text-base font-bold">
              {monthlyDetailFilter === "normal" ? "ถังดับเพลิงผลตรวจปกติ" : monthlyDetailFilter === "abnormal" ? "ถังดับเพลิงที่พบปัญหา" : "ถังดับเพลิงที่ตรวจแล้ว"}
            </DialogTitle>
            <p className="text-sm text-muted-foreground">
              เดือน {format(monthStart, "MMMM yyyy", { locale: th })} · {monthlyDetailChecks.length} ถัง · แสดงผลตรวจล่าสุดของแต่ละถัง แตะรายการเพื่อดูผลตรวจครบถ้วน
            </p>
          </DialogHeader>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain p-4">
            {monthlyDetailChecks.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">ไม่พบรายการในกลุ่มนี้</p>
            ) : monthlyDetailChecks.map((check: any) => {
              const isNormal = isFireCheckNormal(check);
              return (
                <button
                  key={check.id}
                  type="button"
                  onClick={() => setSelectedCheck(check)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left transition-colors hover:border-primary/40 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-slate-900">{check.location_name || check.location || "ไม่ระบุตำแหน่ง"}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {format(new Date(check.checked_at), "d MMM yyyy HH:mm", { locale: th })} น. · ผู้ตรวจ {check.inspector_name || "-"}
                    </span>
                    {(check.location_building || check.location_floor) && (
                      <span className="mt-0.5 block text-xs text-muted-foreground">{[check.location_building, check.location_floor].filter(Boolean).join(" · ")}</span>
                    )}
                  </span>
                  <Badge className={cn("shrink-0 rounded-full", isNormal ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-100" : "bg-red-100 text-red-800 hover:bg-red-100")}>
                    {isNormal ? "ปกติ" : "พบปัญหา"}
                  </Badge>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={!!selectedCheck} onOpenChange={() => setSelectedCheck(null)}>
        <DialogContent className="rounded-3xl max-w-md max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg">รายละเอียดการตรวจถังดับเพลิง</DialogTitle>
          </DialogHeader>
          {selectedCheck && (() => {
            const details: InspectionDetails | null = selectedCheck.inspection_details;
            const checkAllOk = details ? allOkInspection(details) : (selectedCheck.pressure_ok && selectedCheck.condition_ok);
            return (
              <div className="space-y-4">
                <div className="rounded-2xl bg-blue-50 p-4 space-y-1">
                  <p className="text-sm"><span className="font-semibold">ตำแหน่ง:</span> {selectedCheck.location_name || selectedCheck.location}</p>
                  <p className="text-sm"><span className="font-semibold">วันที่ตรวจ:</span> {new Date(selectedCheck.checked_at).toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" })}</p>
                  <p className="text-sm"><span className="font-semibold">เวลา:</span> {new Date(selectedCheck.checked_at).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })} น.</p>
                  <p className="text-sm"><span className="font-semibold">ผู้ตรวจ:</span> {selectedCheck.inspector_name || "-"}</p>
                </div>
                <div className="flex items-center justify-between p-3 rounded-2xl border-2 border-dashed" style={{ borderColor: checkAllOk ? "#22c55e" : "#ef4444" }}>
                  <span className="font-bold">ผลตรวจรวม</span>
                  <Badge variant={checkAllOk ? "default" : "destructive"} className="rounded-xl text-sm">
                    {checkAllOk ? "✅ ปกติทุกรายการ" : `❌ พบปัญหา ${details ? Object.values(details).filter(v => !v).length : 0} รายการ`}
                  </Badge>
                </div>
                {details && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Normal - left */}
                    <div>
                      <h4 className="text-sm font-bold text-emerald-700 mb-2">✅ ปกติ ({inspectionItems.filter(i => details[i.key]).length})</h4>
                      <div className="space-y-1.5">
                        {inspectionItems.filter(i => details[i.key]).map((item) => (
                          <div key={item.key} className="p-2.5 rounded-xl text-sm bg-emerald-50 border border-emerald-200">
                            <p className="font-medium text-emerald-800">{item.label}</p>
                            <p className="text-[11px] text-emerald-600">{item.desc}</p>
                          </div>
                        ))}
                        {inspectionItems.filter(i => details[i.key]).length === 0 && <p className="text-xs text-muted-foreground text-center py-4">ไม่มี</p>}
                      </div>
                    </div>
                    {/* Abnormal - right */}
                    <div>
                      <h4 className="text-sm font-bold text-red-700 mb-2">⚠️ ผิดปกติ ({inspectionItems.filter(i => !details[i.key]).length})</h4>
                      <div className="space-y-1.5">
                        {inspectionItems.filter(i => !details[i.key]).map((item) => (
                          <div key={item.key} className="p-2.5 rounded-xl text-sm bg-red-50 border border-red-200 space-y-1.5">
                            <p className="font-medium text-red-800">{item.label}</p>
                            <p className="text-[11px] text-red-600">{item.desc}</p>
                            <Button size="sm" variant="outline" className="w-full h-7 text-[11px] rounded-lg border-red-300 text-red-700 hover:bg-red-100 gap-1" onClick={() => {
                              setIssueDialog({ ...item, check: selectedCheck }); setIssueNotes("");
                            }}>
                              <Wrench className="h-3 w-3" /> จัดการปัญหา
                            </Button>
                          </div>
                        ))}
                        {inspectionItems.filter(i => !details[i.key]).length === 0 && <p className="text-xs text-muted-foreground text-center py-4">ไม่มี</p>}
                      </div>
                    </div>
                  </div>
                )}
                {selectedCheck.notes && (
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs font-semibold text-slate-500 mb-1">หมายเหตุ</p>
                    <p className="text-sm">{selectedCheck.notes}</p>
                  </div>
                )}
                <Button variant="outline" className="w-full rounded-2xl h-11 gap-1.5" onClick={() => {
                  const details: InspectionDetails | null = selectedCheck.inspection_details;
                  exportToExcel([{
                    "ตำแหน่ง": selectedCheck.location_name || selectedCheck.location,
                    "วันที่ตรวจ": new Date(selectedCheck.checked_at).toLocaleDateString("th-TH"),
                    "เวลา": new Date(selectedCheck.checked_at).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }),
                    "ผู้ตรวจ": selectedCheck.inspector_name || "-",
                    ...Object.fromEntries(inspectionItems.map(item => [item.label, details ? (details[item.key] ? "ปกติ" : "ผิดปกติ") : "-"])),
                    "หมายเหตุ": selectedCheck.notes || "-",
                  }], `fire-check-${new Date(selectedCheck.checked_at).toISOString().split("T")[0]}`, "ผลตรวจถังดับเพลิง");
                  toast.success("ส่งออก Excel สำเร็จ");
                }}>
                  <Download className="h-4 w-4" /> Export Excel
                </Button>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Issue resolution dialog for fire check */}
      <Dialog open={!!issueDialog} onOpenChange={(o) => !o && setIssueDialog(null)}>
        <DialogContent className="rounded-3xl max-w-md">
          <DialogHeader><DialogTitle>จัดการปัญหาถังดับเพลิง</DialogTitle></DialogHeader>
          {issueDialog && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-red-50 border border-red-200 p-4 space-y-1">
                <p className="text-sm font-bold text-red-800">{issueDialog.label}</p>
                <p className="text-xs text-red-600">{issueDialog.desc}</p>
                {issueDialog.check && (
                  <p className="text-xs text-muted-foreground mt-1">ตำแหน่ง: {issueDialog.check.location_name || issueDialog.check.location}</p>
                )}
              </div>
              <div>
                <Label className="text-sm font-semibold">วิธีการจัดการ/แก้ไขปัญหา</Label>
                <Textarea value={issueNotes} onChange={(e) => setIssueNotes(e.target.value)} placeholder="ระบุวิธีการแก้ไขปัญหา..." rows={3} className="rounded-2xl mt-1" />
              </div>
              <Button className="w-full h-12 rounded-2xl font-bold" disabled={!issueNotes.trim() || issueSaving} onClick={async () => {
                setIssueSaving(true);
                const chk = issueDialog.check;
                const { error } = await supabase.from("issues").insert({
                  title: `[ถังดับเพลิง] ${issueDialog.label} ผิดปกติ`,
                  description: `ตำแหน่ง: ${chk?.location_name || chk?.location || "-"}\n${issueDialog.desc}`,
                  source_module: "fire_check", source_id: chk?.id,
                  severity: "high", status: "resolved",
                  resolution_notes: issueNotes,
                  department_name: chk?.departments?.name || null,
                  created_by: user?.id,
                  resolved_at: new Date().toISOString(), resolved_by: user?.id,
                });
                setIssueSaving(false);
                if (error) { toast.error(error.message); return; }
                toast.success("บันทึกการจัดการปัญหาสำเร็จ");
                setIssueDialog(null);
                queryClient.invalidateQueries({ queryKey: ["issues"] });
              }}>
                {issueSaving ? "กำลังบันทึก..." : "บันทึกการจัดการปัญหา"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
