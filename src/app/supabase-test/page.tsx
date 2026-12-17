
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function SupabaseTest() {
  const [result, setResult] = useState("Testing connection...");

  useEffect(() => {
    async function testConnection() {
      const { data, error } = await supabase
        .from("connection_test")
        .select("*");

      if (error) {
        setResult("FAILED: " + error.message);
        return;
      }

      setResult(JSON.stringify(data, null, 2));
    }

    testConnection();
  }, []);

  return (
    <main className="min-h-screen p-10">
      <h1 className="text-2xl font-bold">
        Supabase Connection Test
      </h1>

      <pre className="mt-5 rounded-lg bg-gray-100 p-5 text-black">
        {result}
      </pre>
    </main>
  );
}
