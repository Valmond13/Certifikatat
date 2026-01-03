import { useParams } from "wouter";
import { useState } from "react";
import { useStudents, useToggleGiven, useDeleteStudent } from "@/hooks/use-students";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from "@/components/ui/table";
import { 
  CheckCircle2, 
  RotateCcw, 
  Trash2, 
  Search,
  FileDown,
  Printer,
  Copy,
  Check
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export default function CategoryPage() {
  const { category } = useParams<{ category: string }>();
  const [activeTab, setActiveTab] = useState<"pending" | "given">("pending");
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  
  // Fetch students for this category
  const { data: students, isLoading } = useStudents(category);
  const { mutate: toggleGiven } = useToggleGiven();
  const { mutate: deleteStudent } = useDeleteStudent();

  const isPrimary = category?.startsWith("P");
  const threshold = category?.split("-")[1];

  const filteredStudents = students?.filter(s => {
    const matchesTab = activeTab === "pending" ? !s.isGiven : s.isGiven;
    const matchesSearch = s.formattedName.toLowerCase().includes(search.toLowerCase()) || 
                          s.classRaw.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  }) || [];

  const handleExportCSV = () => {
    if (!filteredStudents.length) return;
    
    const headers = ["Student Name", "Class", "Points"];
    const rows = filteredStudents.map(s => [
      s.formattedName,
      s.classRaw,
      s.points
    ]);
    
    const csvContent = [
      headers.join(","),
      ...rows.map(e => e.join(","))
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `students_${category}_${activeTab}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const copyNames = () => {
    const names = filteredStudents.map(s => s.formattedName).join("\n");
    navigator.clipboard.writeText(names).then(() => {
      setCopied(true);
      toast({
        title: "Names Copied",
        description: `Copied ${filteredStudents.length} names to clipboard.`,
      });
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (isLoading) {
    return <div className="p-8 text-center">Loading students...</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 print:p-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-foreground">{category}</h1>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${isPrimary ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"}`}>
              {isPrimary ? "Primary" : "Secondary"}
            </span>
          </div>
          <p className="text-muted-foreground mt-1">Students with {threshold}+ points</p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2" onClick={handleExportCSV}>
            <FileDown className="w-4 h-4" /> Export CSV
          </Button>
          <Button variant="default" className="gap-2 bg-primary hover:bg-primary/90" onClick={handlePrint}>
            <Printer className="w-4 h-4" /> Print Certificates
          </Button>
        </div>
      </div>

      <div className="hidden print:block mb-8">
        <h1 className="text-2xl font-bold mb-2">Certificate List: {category}</h1>
        <p className="text-sm text-gray-500">Total Students: {filteredStudents.length}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-card p-1 rounded-xl border border-border/50 print:hidden">
        <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)} className="w-full sm:w-auto">
          <TabsList>
            <TabsTrigger value="pending" className="px-6">To Print</TabsTrigger>
            <TabsTrigger value="given" className="px-6">Given</TabsTrigger>
          </TabsList>
        </Tabs>
        
        <div className="relative w-full sm:w-64 mr-2">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search students..." 
            className="pl-9 h-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden print:border-none print:shadow-none">
        <Table>
          <TableHeader className="bg-muted/40 print:bg-transparent">
            <TableRow>
              <TableHead className="w-[40%]">
                <div className="flex items-center gap-2">
                  Student Name
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6 print:hidden" 
                    onClick={copyNames}
                    title="Copy all names"
                  >
                    {copied ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
                  </Button>
                </div>
              </TableHead>
              <TableHead>Class</TableHead>
              <TableHead className="text-right">Points</TableHead>
              <TableHead className="text-right print:hidden">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <TableRow key={student.id} className="group break-inside-avoid">
                  <TableCell className="font-medium text-foreground">
                    {student.formattedName}
                  </TableCell>
                  <TableCell>
                    <span className="px-2 py-1 bg-muted rounded text-xs font-semibold print:bg-transparent print:p-0 print:text-sm">
                      {student.classRaw}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {student.points}
                  </TableCell>
                  <TableCell className="text-right print:hidden">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="sm"
                        variant={activeTab === "pending" ? "default" : "secondary"}
                        onClick={() => toggleGiven({ id: student.id, isGiven: !student.isGiven })}
                        className={activeTab === "pending" ? "bg-green-600 hover:bg-green-700" : ""}
                      >
                        {activeTab === "pending" ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 mr-1" /> Mark Given
                          </>
                        ) : (
                          <>
                            <RotateCcw className="w-4 h-4 mr-1" /> Revert
                          </>
                        )}
                      </Button>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Student?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently remove {student.formattedName} from the system.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() => deleteStudent(student.id)}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                  No students found in this list.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
      <div className="text-xs text-muted-foreground text-center print:hidden">
        Showing {filteredStudents.length} students
      </div>
    </div>
  );
}

