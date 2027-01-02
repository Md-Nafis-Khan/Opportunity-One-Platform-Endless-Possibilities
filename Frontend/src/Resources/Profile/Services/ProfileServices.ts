import {
  ProfileApiInstance,
  type CreateEducationPayload,
  type CreateExperiencePayload,
  type CreatePortfolioItemPayload,
  type CreateProfilePayload,
  type DeleteMessageResponse,
  type Education,
  type Experience,
  type PortfolioItem,
  type ProfessionalProfile,
  type PublicProfileResponse,
  type UpdateEducationPayload,
  type UpdateExperiencePayload,
  type UpdatePortfolioItemPayload,
  type UpdateProfilePayload,
} from "../API/ProfileApi";

class ProfileService {
  async createProfile(
    payload: CreateProfilePayload,
  ): Promise<ProfessionalProfile> {
    return ProfileApiInstance.createProfile(payload);
  }

  async getMyProfile(): Promise<ProfessionalProfile> {
    return ProfileApiInstance.getMyProfile();
  }

  async updateMyProfile(
    payload: UpdateProfilePayload,
  ): Promise<ProfessionalProfile> {
    return ProfileApiInstance.updateMyProfile(payload);
  }

  async getExperiences(): Promise<Experience[]> {
    return ProfileApiInstance.getExperiences();
  }

  async createExperience(
    payload: CreateExperiencePayload,
  ): Promise<Experience> {
    return ProfileApiInstance.createExperience(payload);
  }

  async updateExperience(
    experienceId: string,
    payload: UpdateExperiencePayload,
  ): Promise<Experience> {
    return ProfileApiInstance.updateExperience(experienceId, payload);
  }

  async deleteExperience(experienceId: string): Promise<DeleteMessageResponse> {
    return ProfileApiInstance.deleteExperience(experienceId);
  }

  async getEducations(): Promise<Education[]> {
    return ProfileApiInstance.getEducations();
  }

  async createEducation(payload: CreateEducationPayload): Promise<Education> {
    return ProfileApiInstance.createEducation(payload);
  }

  async updateEducation(
    educationId: string,
    payload: UpdateEducationPayload,
  ): Promise<Education> {
    return ProfileApiInstance.updateEducation(educationId, payload);
  }

  async deleteEducation(educationId: string): Promise<DeleteMessageResponse> {
    return ProfileApiInstance.deleteEducation(educationId);
  }

  async getPortfolioItems(): Promise<PortfolioItem[]> {
    return ProfileApiInstance.getPortfolioItems();
  }

  async createPortfolioItem(
    payload: CreatePortfolioItemPayload,
  ): Promise<PortfolioItem> {
    return ProfileApiInstance.createPortfolioItem(payload);
  }

  async updatePortfolioItem(
    portfolioItemId: string,
    payload: UpdatePortfolioItemPayload,
  ): Promise<PortfolioItem> {
    return ProfileApiInstance.updatePortfolioItem(
      portfolioItemId,
      payload,
    );
  }

  async deletePortfolioItem(
    portfolioItemId: string,
  ): Promise<DeleteMessageResponse> {
    return ProfileApiInstance.deletePortfolioItem(portfolioItemId);
  }

  async getPublicProfile(userId: string): Promise<PublicProfileResponse> {
    return ProfileApiInstance.getPublicProfile(userId);
  }
}

const ProfileServiceInstance = new ProfileService();

export { ProfileService, ProfileServiceInstance };
