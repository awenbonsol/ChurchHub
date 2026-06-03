export type UserRole = "admin" | "member";
export type MemberStatus = "active" | "archived";
export type EventFilter = "upcoming" | "past" | "all";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;
}

export interface Member {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  status: MemberStatus;
  assigned_role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Group {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  member_count?: number;
}

export interface GroupMember {
  group_id: string;
  member_id: string;
  joined_at: string;
  member?: Member;
}

export interface Event {
  id: string;
  title: string;
  description: string | null;
  event_date: string;
  location: string | null;
  created_at: string;
  updated_at: string;
}

export interface EventAttendance {
  event_id: string;
  member_id: string;
  recorded_at: string;
  member?: Member;
}

export interface ChurchSettings {
  id: number;
  name: string;
  description: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  pastor_name: string | null;
  service_times: string | null;
  updated_at: string;
}

export interface DashboardStats {
  activeMembers: number;
  totalGroups: number;
  upcomingEvents: number;
}
