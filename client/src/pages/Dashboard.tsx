import { useStudents } from "@/hooks/use-students";
import { StatCard } from "@/components/StatCard";
import { Award, Users, GraduationCap, School } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  // Fetch all students to calculate stats client-side (for this scale it's fine)
  const { data: students, isLoading } = useStudents();

  if (isLoading) {
    return (
      <div className="p-8 space-y-8 animate-pulse">
        <div className="h-8 w-48 bg-gray-200 rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-gray-200 rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  const allStudents = students || [];
  const primaryCount = allStudents.filter(s => s.isPrimary).length;
  const secondaryCount = allStudents.filter(s => !s.isPrimary).length;
  
  // Group counts by category
  const countsByCategory = allStudents.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Overview of certificate candidates across all levels.</p>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10"
      >
        <motion.div variants={item}>
          <StatCard 
            title="Total Candidates" 
            value={allStudents.length} 
            icon={<Users className="w-6 h-6" />}
          />
        </motion.div>
        <motion.div variants={item}>
          <StatCard 
            title="Primary Students" 
            value={primaryCount} 
            icon={<School className="w-6 h-6" />}
          />
        </motion.div>
        <motion.div variants={item}>
          <StatCard 
            title="Secondary Students" 
            value={secondaryCount} 
            icon={<GraduationCap className="w-6 h-6" />}
          />
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Primary Categories */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-2 mb-4">
            <School className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold">Primary Breakdown</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {["P-50", "P-100", "P-200", "P-300"].map(cat => (
              <div key={cat} className="bg-white p-4 rounded-xl border border-border/50 shadow-sm flex justify-between items-center">
                <span className="font-medium text-muted-foreground">{cat}</span>
                <span className="font-bold text-2xl">{countsByCategory[cat] || 0}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Secondary Categories */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-2 mb-4">
            <GraduationCap className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold">Secondary Breakdown</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {["S-50", "S-100", "S-200", "S-300"].map(cat => (
              <div key={cat} className="bg-white p-4 rounded-xl border border-border/50 shadow-sm flex justify-between items-center">
                <span className="font-medium text-muted-foreground">{cat}</span>
                <span className="font-bold text-2xl">{countsByCategory[cat] || 0}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
