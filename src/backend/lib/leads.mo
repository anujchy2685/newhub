import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Common "../types/common";
import LeadTypes "../types/leads";

module {
  public func createLead(
    leads : Map.Map<Nat, LeadTypes.Lead>,
    counter : List.List<Nat>,
    caller : Principal,
    name : Text,
    email : Text,
    phone : Text,
    company : Text,
    status : LeadTypes.LeadStatus,
    stage : Text,
    notes : Text,
    now : Common.Timestamp,
  ) : LeadTypes.Lead {
    let id = counter.at(0);
    counter.put(0, id + 1);
    let lead : LeadTypes.Lead = {
      id;
      name;
      email;
      phone;
      company;
      status;
      stage;
      owner = caller;
      notes;
      createdAt = now;
      updatedAt = now;
    };
    leads.add(id, lead);
    lead;
  };

  public func getLead(
    leads : Map.Map<Nat, LeadTypes.Lead>,
    id : Nat,
  ) : ?LeadTypes.Lead {
    leads.get(id);
  };

  public func getLeads(
    leads : Map.Map<Nat, LeadTypes.Lead>,
    caller : Principal,
    isAdmin : Bool,
    filter : LeadTypes.LeadFilter,
    pagination : Common.PaginationParams,
  ) : Common.PaginatedResult<LeadTypes.Lead> {
    let filtered = List.fromIter<LeadTypes.Lead>(leads.values()).filter(func(lead) {
      let ownerMatch = if (isAdmin) true else Principal.equal(lead.owner, caller);
      let statusMatch = switch (filter.status) {
        case (?s) { s == lead.status };
        case null { true };
      };
      let stageMatch = switch (filter.stage) {
        case (?st) { st == lead.stage };
        case null { true };
      };
      let filterOwnerMatch = switch (filter.owner) {
        case (?o) { Principal.equal(o, lead.owner) };
        case null { true };
      };
      ownerMatch and statusMatch and stageMatch and filterOwnerMatch;
    });
    let total = filtered.size();
    let items = filtered.sliceToArray(pagination.offset, pagination.offset + pagination.limit);
    { items; total; offset = pagination.offset; limit = pagination.limit };
  };

  public func updateLead(
    leads : Map.Map<Nat, LeadTypes.Lead>,
    id : Nat,
    caller : Principal,
    isAdmin : Bool,
    name : Text,
    email : Text,
    phone : Text,
    company : Text,
    status : LeadTypes.LeadStatus,
    stage : Text,
    notes : Text,
    now : Common.Timestamp,
  ) : ?LeadTypes.Lead {
    switch (leads.get(id)) {
      case (?existing) {
        if (not isAdmin and not Principal.equal(existing.owner, caller)) {
          return null;
        };
        let updated : LeadTypes.Lead = {
          existing with
          name;
          email;
          phone;
          company;
          status;
          stage;
          notes;
          updatedAt = now;
        };
        leads.add(id, updated);
        ?updated;
      };
      case null { null };
    };
  };

  public func deleteLead(
    leads : Map.Map<Nat, LeadTypes.Lead>,
    id : Nat,
    caller : Principal,
    isAdmin : Bool,
  ) : Bool {
    switch (leads.get(id)) {
      case (?existing) {
        if (not isAdmin and not Principal.equal(existing.owner, caller)) {
          return false;
        };
        leads.remove(id);
        true;
      };
      case null { false };
    };
  };
};
