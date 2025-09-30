import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Testimonial {
  name: string;
  role: string;
  avatar: string;
  rating: number;
  text: string;
  project_name?: string;
}

export function useTestimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const { data, error } = await supabase
          .from("feedback")
          .select(`
            comment,
            rating,
            project:projects(name),
            client:profiles!feedback_client_id_fkey (
              first_name,
              last_name,
              avatar_url
            )
          `)
          .eq("is_public", true)
          .not("comment", "is", null)
          .order("rating", { ascending: false })
          .limit(6);

        if (error) throw error;

        console.log("✅ Datos crudos desde Supabase:", data);

        const formatted = (data || []).map((item: any) => {
          const name = item.client
            ? `${item.client.first_name || ""} ${item.client.last_name || ""}`.trim() || "Cliente"
            : "Cliente";

          const rawAvatar: string | undefined = item.client?.avatar_url;
          const avatar = rawAvatar
            ? (/^https?:\/\//i.test(rawAvatar)
                ? rawAvatar
                : supabase.storage.from('avatars').getPublicUrl(rawAvatar).data.publicUrl)
            : "/placeholder.svg";

          return {
            name,
            role: item.project?.name ? "Cliente" : "Cliente General",
            avatar: avatar || "/placeholder.svg",
            rating: item.rating || 5,
            text: item.comment,
            project_name: item.project?.name,
          } as Testimonial;
        });

        console.log("🎨 Testimonios formateados:", formatted);

        setTestimonials(formatted);
      } catch (err) {
        console.error("❌ Error fetching testimonials:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTestimonials();
  }, []);

  return { testimonials, loading };
}
