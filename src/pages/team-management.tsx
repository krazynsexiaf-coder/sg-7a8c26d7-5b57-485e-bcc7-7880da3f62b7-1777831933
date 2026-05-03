import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { authService } from "@/services/authService";
import { tierService } from "@/services/tierService";
import { ArrowLeft, UserPlus, Mail, Shield, Trash2 } from "lucide-react";
import Head from "next/head";

interface TeamMember {
  id: string;
  email: string;
  role: string;
  status: string;
  invited_at: string;
}

export default function TeamManagement() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");

  useEffect(() => {
    checkAccess();
  }, []);

  const checkAccess = async () => {
    const session = await authService.getCurrentSession();
    if (!session) {
      router.push("/login");
      return;
    }

    const tier = await tierService.getUserTier(session.user.id);
    if (!tier || !['business_owner', 'professional_marketplace'].includes(tier.tier_level)) {
      router.push("/pricing");
      return;
    }

    // Mock team members for now
    setTeamMembers([
      {
        id: "1",
        email: "john@example.com",
        role: "manager",
        status: "active",
        invited_at: new Date().toISOString()
      },
      {
        id: "2",
        email: "sarah@example.com",
        role: "technician",
        status: "pending",
        invited_at: new Date().toISOString()
      }
    ]);

    setLoading(false);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;

    // TODO: Implement actual team invite functionality
    alert(`Team invite feature coming soon! Would invite: ${inviteEmail}`);
    setInviteEmail("");
  };

  const handleRemove = async (memberId: string) => {
    if (confirm("Are you sure you want to remove this team member?")) {
      // TODO: Implement actual team member removal
      setTeamMembers(teamMembers.filter(m => m.id !== memberId));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-muted">
        <Navigation />
        <div className="container py-20 text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted">
      <Head>
        <title>Team Management | ChooSolv</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <Navigation />

      <div className="container py-12">
        <Link href="/business-dashboard">
          <Button variant="ghost" className="gap-2 mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="font-heading text-4xl font-bold mb-2">
            Team Management
          </h1>
          <p className="text-muted-foreground">
            Invite and manage your team members
          </p>
        </div>

        {/* Invite Form */}
        <Card className="p-6 mb-8">
          <h2 className="font-heading text-xl font-bold mb-4">
            Invite Team Member
          </h2>
          <form onSubmit={handleInvite} className="flex gap-3">
            <Input
              type="email"
              placeholder="colleague@example.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="flex-1"
              required
            />
            <Button type="submit" className="gap-2">
              <UserPlus className="h-4 w-4" />
              Send Invite
            </Button>
          </form>
        </Card>

        {/* Team Members List */}
        <div className="space-y-4">
          <h2 className="font-heading text-xl font-bold">Team Members</h2>
          
          {teamMembers.map(member => (
            <Card key={member.id} className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mail className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">{member.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="gap-1">
                        <Shield className="h-3 w-3" />
                        {member.role}
                      </Badge>
                      <Badge variant={member.status === 'active' ? 'default' : 'secondary'}>
                        {member.status}
                      </Badge>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemove(member.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}

          {teamMembers.length === 0 && (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground">
                No team members yet. Invite your first team member above!
              </p>
            </Card>
          )}
        </div>

        {/* Team Limits */}
        <Card className="p-6 mt-8 bg-muted">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold mb-1">Team Member Limit</h3>
              <p className="text-sm text-muted-foreground">
                Business Owner tier: Up to 3 team members
              </p>
              <p className="text-sm text-muted-foreground">
                Professional Marketplace tier: Unlimited team members
              </p>
            </div>
            <Badge>{teamMembers.length} / 3</Badge>
          </div>
        </Card>
      </div>
    </div>
  );
}