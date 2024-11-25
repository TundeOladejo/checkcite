const getStatusClass = (status) => {
    switch (status) {
      case "active":
        return "text-[#01B348] bg-[#F0FBF4] border-[#E0F6E9]";
      case "ongoing":
        return "text-[#01B348] bg-[#F0FBF4] border-[#E0F6E9]";
      case "maintenance":
        return "text-[#D49502] bg-[#FEFAF0] border-[#FDF4E0]";
      case "pending":
        return "text-[#D49502] bg-[#FEFAF0] border-[#FDF4E0]";
      case "upcoming":
        return "text-[#D49502] bg-[#FEFAF0] border-[#FDF4E0]";
      case "inactive":
        return "text-[#4E5D6C] bg-[#F9F9FA] border-[#F2F2F2]";
      case "resolved":
        return "text-[#4E5D6C] bg-[#F9F9FA] border-[#F2F2F2]";
      case "queued":
        return "text-[#4E5D6C] bg-[#F9F9FA] border-[#F2F2F2]";
      case "completed":
        return "text-[#048BE5] bg-[#F0F8FE] border-[#E0F1FB]";
      case "flagged":
        return "text-[#D22727] bg-[#FCF2F7] border-[#F9E5E5]";
      case "past-due":
        return "text-[#D22727] bg-[#FCF2F7] border-[#F9E5E5]";
      default:
        return ""; // No class for other statuses
    }
  };

  export default getStatusClass;
