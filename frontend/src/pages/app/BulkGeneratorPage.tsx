import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/shared/PageHelpers";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { bulkApi } from "@/services/api";
import { useToast } from "@/components/ui/use-toast";
import { Upload, FileSpreadsheet, Download, CheckCircle2, XCircle, Loader2 } from "lucide-react";

export default function BulkGeneratorPage() {
  const [rows, setRows] = useState<{ name: string; url: string }[]>([]);
  const [fileName, setFileName] = useState("");
  const [jobId, setJobId] = useState<string | null>(null);
  const [job, setJob] = useState<any>(null);
  const [parsing, setParsing] = useState(false);
  const [starting, setStarting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!jobId) return;
    const interval = setInterval(async () => {
      const res = await bulkApi.getJob(jobId);
      setJob(res.job);
      if (res.job.status === "COMPLETED" || res.job.status === "FAILED") {
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [jobId]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setParsing(true);
    try {
      const res = await bulkApi.parseCsv(file);
      setRows(res.rows);
      toast({ variant: "success", title: `Parsed ${res.count} rows` });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Couldn't parse CSV", description: err?.message });
      setRows([]);
    } finally {
      setParsing(false);
    }
  }

  async function handleGenerate() {
    if (rows.length === 0) return;
    setStarting(true);
    try {
      const res = await bulkApi.generate(rows, { fgColor: "#4F46E5", bgColor: "#FFFFFF", dotStyle: "square", errorCorrection: "M" });
      setJobId(res.job.id);
      setJob(res.job);
    } catch (err: any) {
      toast({ variant: "destructive", title: "Couldn't start bulk generation", description: err?.message });
    } finally {
      setStarting(false);
    }
  }

  function handleDownload() {
    if (!jobId) return;
    window.location.href = bulkApi.downloadUrl(jobId);
  }

  function reset() {
    setRows([]);
    setFileName("");
    setJobId(null);
    setJob(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  const progressPct = job ? Math.round((job.processedCount / job.totalCount) * 100) : 0;

  return (
    <div>
      <PageHeader title="Bulk QR Generator" subtitle="Generate up to 2,000 QR codes at once from a CSV file." />

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6 space-y-4">
            <p className="text-sm font-semibold">1. Upload CSV</p>
            <p className="text-xs text-muted-foreground">
              CSV must have <span className="font-mono bg-secondary px-1 rounded">name</span> and{" "}
              <span className="font-mono bg-secondary px-1 rounded">url</span> columns.
            </p>

            <div
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary-400 transition-colors"
            >
              {parsing ? (
                <Loader2 className="h-8 w-8 mx-auto text-primary-600 animate-spin" />
              ) : (
                <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
              )}
              <p className="text-sm font-medium mt-3">{fileName || "Click to upload CSV"}</p>
              <p className="text-xs text-muted-foreground mt-1">name,url — one row per QR code</p>
            </div>
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFileChange} />

            {rows.length > 0 && (
              <>
                <div className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm">
                  <FileSpreadsheet className="h-4 w-4 text-primary-600" />
                  <span className="font-medium">{rows.length} rows ready</span>
                </div>
                <div className="max-h-40 overflow-y-auto scrollbar-thin border border-border rounded-lg divide-y divide-border">
                  {rows.slice(0, 8).map((r, i) => (
                    <div key={i} className="px-3 py-2 text-xs flex justify-between gap-2">
                      <span className="font-medium truncate">{r.name}</span>
                      <span className="text-muted-foreground truncate">{r.url}</span>
                    </div>
                  ))}
                  {rows.length > 8 && <div className="px-3 py-2 text-xs text-muted-foreground">+ {rows.length - 8} more rows</div>}
                </div>
                <Button className="w-full" size="lg" onClick={handleGenerate} loading={starting} disabled={!!jobId}>
                  Generate {rows.length} QR Codes
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-4">
            <p className="text-sm font-semibold">2. Progress</p>

            {!job ? (
              <div className="h-64 flex flex-col items-center justify-center text-center text-sm text-muted-foreground">
                <FileSpreadsheet className="h-10 w-10 mb-3 opacity-40" />
                Upload a CSV and start generation to see progress here.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span>
                    {job.status === "COMPLETED" ? (
                      <Badge variant="success">Completed</Badge>
                    ) : job.status === "FAILED" ? (
                      <Badge variant="destructive">Failed</Badge>
                    ) : (
                      <Badge>{job.status}</Badge>
                    )}
                  </span>
                  <span className="text-muted-foreground">
                    Generating {job.processedCount} / {job.totalCount}
                  </span>
                </div>
                <Progress value={progressPct} />

                {job.status === "COMPLETED" && (
                  <div className="rounded-lg bg-green-50 dark:bg-green-900/20 p-4 flex items-center gap-3">
                    <CheckCircle2 className="h-8 w-8 text-green-600 shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold">All {job.processedCount} QR codes generated</p>
                      <p className="text-xs text-muted-foreground">Download the ZIP with all PNG images below.</p>
                    </div>
                  </div>
                )}

                {job.status === "FAILED" && (
                  <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-4 flex items-center gap-3">
                    <XCircle className="h-8 w-8 text-red-600 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold">Generation failed</p>
                      <p className="text-xs text-muted-foreground">{job.errorLog}</p>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  {job.status === "COMPLETED" && (
                    <Button className="flex-1" onClick={handleDownload}>
                      <Download className="h-4 w-4" /> Download ZIP
                    </Button>
                  )}
                  <Button variant="outline" className="flex-1" onClick={reset}>
                    Start New Batch
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
