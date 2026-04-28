import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import UserTypes "types/users";
import LeadTypes "types/leads";
import ContactTypes "types/contacts";
import TaskTypes "types/tasks";
import ActivityTypes "types/activity";
import UsersMixin "mixins/users-api";
import LeadsMixin "mixins/leads-api";
import ContactsMixin "mixins/contacts-api";
import TasksMixin "mixins/tasks-api";
import ActivityMixin "mixins/activity-api";

actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profiles & invites
  let userProfiles = Map.empty<Principal, UserTypes.UserProfile>();
  let userInvites = Map.empty<Text, UserTypes.InviteRecord>();
  include UsersMixin(accessControlState, userProfiles, userInvites);

  // Activity log (shared across domains)
  let activityLog = List.empty<ActivityTypes.ActivityRecord>();
  let activityCounter = List.singleton<Nat>(1);

  // Leads
  let leads = Map.empty<Nat, LeadTypes.Lead>();
  let leadCounter = List.singleton<Nat>(1);
  include LeadsMixin(accessControlState, leads, leadCounter, activityLog, activityCounter);

  // Contacts
  let contacts = Map.empty<Nat, ContactTypes.Contact>();
  let contactCounter = List.singleton<Nat>(1);
  include ContactsMixin(accessControlState, contacts, contactCounter, activityLog, activityCounter);

  // Tasks
  let tasks = Map.empty<Nat, TaskTypes.Task>();
  let taskCounter = List.singleton<Nat>(1);
  include TasksMixin(accessControlState, tasks, taskCounter, activityLog, activityCounter);

  include ActivityMixin(accessControlState, activityLog, activityCounter);
};
