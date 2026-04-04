import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { AnimatedSection } from "@/components/AnimatedSection";

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState(user?.name || "");
  const [email] = useState(user?.email || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [saving, setSaving] = useState(false);

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleSave = async () => {
    setSaving(true);
    await updateProfile({ name, bio });
    setSaving(false);
    toast({ title: "Profile updated", description: "Your changes have been saved." });
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-20 right-20 -z-10 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px]" />
      
      <Navbar />
      <main className="mx-auto max-w-2xl px-6 pt-24 pb-16">
        <AnimatedSection direction="down" delay={0}>
          <h1 className="mb-8 text-4xl font-extrabold text-foreground tracking-tight">Profile</h1>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.1}>
          <Card className="glass border-white/40 dark:border-white/10 shadow-lg overflow-hidden">
            <CardHeader className="pb-4 border-b border-border/40 bg-secondary/20">
              <CardTitle className="text-xl font-bold">Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-7 pt-6">
              <div className="flex items-center gap-5 p-4 rounded-xl border border-border/40 bg-background/50 shadow-sm">
                <Avatar className="h-20 w-20 shadow-sm border border-border/20">
                  <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">{initials}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-xl font-extrabold text-foreground">{name || "User"}</p>
                  <p className="text-sm font-semibold tracking-wider uppercase mt-1 text-primary/80">{user?.role}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-bold text-foreground/80">Full Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="h-11 font-medium focus-visible:ring-primary/30" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-bold text-foreground/80">Email</Label>
                <div className="relative">
                  <Input id="email" value={email} disabled className="h-11 font-medium opacity-60 bg-secondary/30" />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">Read Only</span>
                  </div>
                </div>
                <p className="text-xs font-semibold text-muted-foreground/60 tracking-wider">Email cannot be changed.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio" className="text-sm font-bold text-foreground/80">Bio</Label>
                <Textarea id="bio" rows={4} placeholder="Tell us about yourself…" value={bio} onChange={(e) => setBio(e.target.value)} className="font-medium focus-visible:ring-primary/30" />
              </div>

              <div className="pt-2">
                <Button onClick={handleSave} className="w-full active:scale-[0.98] h-12 shadow-md shadow-primary/20 text-base font-bold rounded-xl" disabled={saving}>
                  {saving ? <><Loader2 className="h-5 w-5 animate-spin mr-2" />Saving…</> : "Save Changes"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>
      </main>
    </div>
  );
};

export default Profile;
