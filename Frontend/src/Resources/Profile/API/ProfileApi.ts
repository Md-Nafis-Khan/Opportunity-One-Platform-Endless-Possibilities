import { getAxios } from "@/config/axios-config";
import type { UserRole } from "@/lib/account";

export type ProfessionalProfile = {
  id: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  resumeUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateProfilePayload = {
  headline?: string;
  bio?: string;
  location?: string;
  resumeUrl?: string;
};

export type UpdateProfilePayload = {
  headline?: string;
  bio?: string;
  location?: string;
  resumeUrl?: string;
};

export type Experience = {
  id: string;
  organization: string;
  jobTitle: string;
  employmentType: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateExperiencePayload = {
  organization: string;
  jobTitle: string;
  employmentType?: string;
  location?: string;
  startDate: string;
  endDate?: string;
  isCurrent?: boolean;
  description?: string;
};

export type UpdateExperiencePayload = {
  organization?: string;
  jobTitle?: string;
  employmentType?: string | null;
  location?: string | null;
  startDate?: string;
  endDate?: string | null;
  isCurrent?: boolean;
  description?: string | null;
};

export type Education = {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string | null;
  startDate: string | null;
  endDate: string | null;
  grade: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateEducationPayload = {
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate?: string;
  endDate?: string;
  grade?: string;
  description?: string;
};

export type UpdateEducationPayload = {
  institution?: string;
  degree?: string;
  fieldOfStudy?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  grade?: string | null;
  description?: string | null;
};

export type PortfolioItem = {
  id: string;
  title: string;
  description: string | null;
  projectUrl: string | null;
  repositoryUrl: string | null;
  technologies: string[];
  createdAt: string;
  updatedAt: string;
};

export type CreatePortfolioItemPayload = {
  title: string;
  description?: string;
  projectUrl?: string;
  repositoryUrl?: string;
  technologies?: string[];
};

export type UpdatePortfolioItemPayload = {
  title?: string;
  description?: string | null;
  projectUrl?: string | null;
  repositoryUrl?: string | null;
  technologies?: string[];
};

export type PublicExperience = {
  id: string;
  organization: string;
  jobTitle: string;
  employmentType: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
};

export type PublicEducation = {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string | null;
  startDate: string | null;
  endDate: string | null;
  grade: string | null;
  description: string | null;
};

export type PublicPortfolioItem = {
  id: string;
  title: string;
  description: string | null;
  projectUrl: string | null;
  repositoryUrl: string | null;
  technologies: string[];
};

export type PublicSkill = {
  name: string;
  category: string | null;
  proficiency: string | null;
};

export type PublicProfile = {
  id: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  experiences: PublicExperience[];
  educations: PublicEducation[];
  portfolioItems: PublicPortfolioItem[];
  skills: PublicSkill[];
};

export type PublicProfileResponse = {
  user: {
    id: string;
    fullName: string;
    role: UserRole;
  };
  profile: PublicProfile | null;
};

export type DeleteMessageResponse = {
  message: string;
};

class ProfileApi {
  async createProfile(
    payload: CreateProfilePayload,
  ): Promise<ProfessionalProfile> {
    return getAxios<ProfessionalProfile>({
      url: "/profiles",
      method: "POST",
      data: payload,
    });
  }

  async getMyProfile(): Promise<ProfessionalProfile> {
    return getAxios<ProfessionalProfile>({
      url: "/profiles/me",
      method: "GET",
    });
  }

  async updateMyProfile(
    payload: UpdateProfilePayload,
  ): Promise<ProfessionalProfile> {
    return getAxios<ProfessionalProfile>({
      url: "/profiles/me",
      method: "PATCH",
      data: payload,
    });
  }

  async getExperiences(): Promise<Experience[]> {
    return getAxios<Experience[]>({
      url: "/profiles/me/experiences",
      method: "GET",
    });
  }

  async createExperience(
    payload: CreateExperiencePayload,
  ): Promise<Experience> {
    return getAxios<Experience>({
      url: "/profiles/me/experiences",
      method: "POST",
      data: payload,
    });
  }

  async updateExperience(
    experienceId: string,
    payload: UpdateExperiencePayload,
  ): Promise<Experience> {
    return getAxios<Experience>({
      url: `/profiles/me/experiences/${experienceId}`,
      method: "PATCH",
      data: payload,
    });
  }

  async deleteExperience(experienceId: string): Promise<DeleteMessageResponse> {
    return getAxios<DeleteMessageResponse>({
      url: `/profiles/me/experiences/${experienceId}`,
      method: "DELETE",
    });
  }

  async getEducations(): Promise<Education[]> {
    return getAxios<Education[]>({
      url: "/profiles/me/educations",
      method: "GET",
    });
  }

  async createEducation(payload: CreateEducationPayload): Promise<Education> {
    return getAxios<Education>({
      url: "/profiles/me/educations",
      method: "POST",
      data: payload,
    });
  }

  async updateEducation(
    educationId: string,
    payload: UpdateEducationPayload,
  ): Promise<Education> {
    return getAxios<Education>({
      url: `/profiles/me/educations/${educationId}`,
      method: "PATCH",
      data: payload,
    });
  }

  async deleteEducation(educationId: string): Promise<DeleteMessageResponse> {
    return getAxios<DeleteMessageResponse>({
      url: `/profiles/me/educations/${educationId}`,
      method: "DELETE",
    });
  }

  async getPortfolioItems(): Promise<PortfolioItem[]> {
    return getAxios<PortfolioItem[]>({
      url: "/profiles/me/portfolio",
      method: "GET",
    });
  }

  async createPortfolioItem(
    payload: CreatePortfolioItemPayload,
  ): Promise<PortfolioItem> {
    return getAxios<PortfolioItem>({
      url: "/profiles/me/portfolio",
      method: "POST",
      data: payload,
    });
  }

  async updatePortfolioItem(
    portfolioItemId: string,
    payload: UpdatePortfolioItemPayload,
  ): Promise<PortfolioItem> {
    return getAxios<PortfolioItem>({
      url: `/profiles/me/portfolio/${portfolioItemId}`,
      method: "PATCH",
      data: payload,
    });
  }

  async deletePortfolioItem(
    portfolioItemId: string,
  ): Promise<DeleteMessageResponse> {
    return getAxios<DeleteMessageResponse>({
      url: `/profiles/me/portfolio/${portfolioItemId}`,
      method: "DELETE",
    });
  }

  async getPublicProfile(userId: string): Promise<PublicProfileResponse> {
    return getAxios<PublicProfileResponse>({
      url: `/profiles/public/${userId}`,
      method: "GET",
    });
  }
}

const ProfileApiInstance = new ProfileApi();

export { ProfileApi, ProfileApiInstance };
