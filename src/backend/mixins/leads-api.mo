import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import LeadTypes "../types/leads";
import ActivityTypes "../types/activity";
import LeadsLib "../lib/leads";
import ActivityLib "../lib/activity";

mixin (
  accessControlState : AccessControl.AccessControlState,
  leads : Map.Map<Nat, LeadTypes.Lead>,
  leadCounter : List.List<Nat>,
  activityLog : List.List<ActivityTypes.ActivityRecord>,
  activityCounter : List.List<Nat>,
) {
  public shared ({ caller }) func createLead(
    name : Text,
    email : Text,
    phone : Text,
    company : Text,
    status : LeadTypes.LeadStatus,
    stage : Text,
    notes : Text,
  ) : async LeadTypes.Lead {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let now = Time.now();
    let lead = LeadsLib.createLead(leads, leadCounter, caller, name, email, phone, company, status, stage, notes, now);
    ignore ActivityLib.logActivity(activityLog, activityCounter, "create", #lead, lead.id, caller, now);
    lead;
  };

  public query ({ caller }) func getLead(id : Nat) : async ?LeadTypes.Lead {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    switch (LeadsLib.getLead(leads, id)) {
      case (?lead) {
        if (isAdmin or Principal.equal(lead.owner, caller)) { ?lead } else { null };
      };
      case null { null };
    };
  };

  public query ({ caller }) func getLeads(
    filter : LeadTypes.LeadFilter,
    offset : Nat,
    limit : Nat,
  ) : async Common.PaginatedResult<LeadTypes.Lead> {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    LeadsLib.getLeads(leads, caller, isAdmin, filter, { offset; limit });
  };

  public shared ({ caller }) func updateLead(
    id : Nat,
    name : Text,
    email : Text,
    phone : Text,
    company : Text,
    status : LeadTypes.LeadStatus,
    stage : Text,
    notes : Text,
  ) : async ?LeadTypes.Lead {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let now = Time.now();
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    let result = LeadsLib.updateLead(leads, id, caller, isAdmin, name, email, phone, company, status, stage, notes, now);
    switch (result) {
      case (?_) { ignore ActivityLib.logActivity(activityLog, activityCounter, "update", #lead, id, caller, now) };
      case null {};
    };
    result;
  };

  public shared ({ caller }) func deleteLead(id : Nat) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let now = Time.now();
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    let deleted = LeadsLib.deleteLead(leads, id, caller, isAdmin);
    if (deleted) {
      ignore ActivityLib.logActivity(activityLog, activityCounter, "delete", #lead, id, caller, now);
    };
    deleted;
  };
};
