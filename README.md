# AthLink_Final 

## CORE FEATURES/Screens THAT ARE WORKING
**Connect feature**: This feature identifies similar athletes for a user based on their preferences. Specifically, users can choose the sport they want to play and set a skill level range preference (for example, a user may only want to play with other athletes that have a skill level in the range of 2-5). The app then recommends users who share the same sports interests and fall within a skill level range of ±1 from the user's specific preference. This screen also shows a user any friend requests that they have that they have not yet responded to. If the user wants to see information about one of the users that sent them a friend request, they simply click on the name of that user, and they are taken to that user's profile page. If there are no matching athletes to connect with, you can still also see any outgoing requests you have sent by clicking the outgoing request button.

**Profile (edit profile,update sport,userProfile)**: This feature shows a user their information, and allows a user to update any of their information at any time. If they update sport, they reenter all their information (skill level, min skill preference, max skill preference) except their name. The userProfile page is whats rendered when you click on a users name in notifications. You can also logout from this screen.



**Register**: Create your profile by filling out necessary information 

**Other things implemented**:
- implemented tab navigation so our app is catered towards mobile devices 
- implemented stack navigation and nested navigation for profile and notifications (see App.js)

**Messaging feature**:  User can choose from a list of their friends and send and receive messages with them.


# Changes to Revised Design
Currently, users can only select one sport. This was done to make testing and implementing easier and more feasible within the time frame. Having multiple sports complicated our design a lot, and we felt that since a user can update their sport whenever they want, they still have the functionality of multiple sports. In addition the navigation and connect tabs are combined, to make passing info using tab navigation easier.
