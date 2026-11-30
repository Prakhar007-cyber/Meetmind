"use client";

import { motion } from "motion/react";

// Route transition for every dashboard page: a template re-mounts on each
// navigation, so the new page fades and rises in (pattern 1).
export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
    return (
        <motion.div
            className="flex flex-1 flex-col"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
            {children}
        </motion.div>
    );
}
