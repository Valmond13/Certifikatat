import { useState } from "react";
import { useImportStudents } from "@/hooks/use-students";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Upload, AlertCircle, CheckCircle2, FileSpreadsheet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { type ImportRow } from "@shared/schema";

export default function ImportPage() {
  const [rawText, setRawText] = useState("");
  const [parsedRows, setParsedRows] = useState<ImportRow[]>([]);
  const { mutate: importStudents, isPending } = useImportStudents();
  const { toast } = useToast();

  const handlePreview = () => {
    if (!rawText.trim()) {
      setParsedRows([]);
      return;
    }

    const rows: ImportRow[] = [];
    const lines = rawText.trim().split("\n");
    const errors: string[] = [];

    lines.forEach((line, index) => {
      // Split by tab or multiple spaces
      const parts = line.split(/\t/).map(s => s.trim()).filter(Boolean);
      
      if (parts.length >= 3) {
        // Assume order: Name, Class, Points (common copy paste)
        const fullName = parts[0];
        const classStr = parts[1];
        const pointsStr = parts[2];
        const points = parseInt(pointsStr, 10);

        if (isNaN(points)) {
          errors.push(`Line ${index + 1}: Invalid points "${pointsStr}"`);
        } else {
          rows.push({ fullName, classStr, points });
        }
      }
    });

    if (errors.length > 0) {
      toast({
        title: "Parse Warnings",
        description: `Skipped ${errors.length} invalid lines. Check console for details.`,
        variant: "destructive",
      });
      console.warn("Parse errors:", errors);
    }

    setParsedRows(rows);
  };

  const handleSubmit = () => {
    if (parsedRows.length === 0) return;
    
    importStudents({ rows: parsedRows }, {
      onSuccess: () => {
        setRawText("");
        setParsedRows([]);
      }
    });
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Import Students</h1>
        <p className="text-muted-foreground mt-2">Paste data directly from Excel or Google Sheets.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-primary" />
              Paste Data
            </CardTitle>
            <CardDescription>
              Format: <strong>Surname Name</strong> [tab] <strong>Class</strong> [tab] <strong>Points</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea 
              placeholder="Paste rows here..." 
              className="min-h-[300px] font-mono text-sm"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
            />
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => { setRawText(""); setParsedRows([]); }}>Clear</Button>
              <Button onClick={handlePreview} disabled={!rawText.trim()}>Preview Data</Button>
            </div>
          </CardContent>
        </Card>

        <Card className={parsedRows.length > 0 ? "opacity-100" : "opacity-50"}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              Preview ({parsedRows.length} students)
            </CardTitle>
            <CardDescription>Review the data before importing.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 h-[300px] flex flex-col">
            <div className="flex-1 overflow-auto border rounded-md bg-muted/30">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted text-muted-foreground sticky top-0">
                  <tr>
                    <th className="p-2 font-medium">Name</th>
                    <th className="p-2 font-medium">Class</th>
                    <th className="p-2 font-medium text-right">Points</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedRows.map((row, i) => (
                    <tr key={i} className="border-b border-border/50 last:border-0 hover:bg-muted/50">
                      <td className="p-2">{row.fullName}</td>
                      <td className="p-2">{row.classStr}</td>
                      <td className="p-2 text-right">{row.points}</td>
                    </tr>
                  ))}
                  {parsedRows.length === 0 && (
                    <tr>
                      <td colSpan={3} className="p-8 text-center text-muted-foreground">
                        No valid data parsed yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            <Button 
              className="w-full" 
              size="lg"
              disabled={parsedRows.length === 0 || isPending}
              onClick={handleSubmit}
            >
              {isPending ? "Importing..." : "Confirm Import"}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-blue-50/50 border-blue-100">
        <CardContent className="p-4 flex gap-4 items-start text-blue-800 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">Smart Import Logic</p>
            <p>The system will automatically:</p>
            <ul className="list-disc list-inside ml-2 space-y-0.5 opacity-90">
              <li>Detect Primary (1-5) vs Secondary (6-12) based on class</li>
              <li>Assign the correct category (e.g., P-100, S-50) based on points</li>
              <li>Flip "Surname Name" to "Name Surname" for display</li>
              <li>Skip duplicates if the exact name already exists</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
