import Common "common";

module {
  public type LeadStatus = {
    #new_;
    #contacted;
    #qualified;
    #negotiating;
    #closedWon;
    #closedLost;
  };

  public type Lead = {
    id : Common.EntityId;
    name : Text;
    email : Text;
    phone : Text;
    company : Text;
    status : LeadStatus;
    stage : Text;
    owner : Common.UserId;
    notes : Text;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  public type LeadFilter = {
    status : ?LeadStatus;
    stage : ?Text;
    owner : ?Common.UserId;
  };
};
