import { useState } from 'react';
import { Text, FlatList, View, SafeAreaView, ScrollView, 
         StyleSheet, TouchableOpacity } from 'react-native';
import { SegmentedButtons } from 'react-native-paper';
import SignInOutPScreen from './components/SignInOutPScreen';
import ChatViewPScreen from './components/ChatViewPScreen';
import Registration from './components/registration';
import Profile from './components/Profile';
import UpdateSport from './components/updateSport';
// import { firebaseConfig } from './firebaseConfig.js'
import styles from './styles';
import { emailOf } from './utils';
import { firebaseConfig } from './firebaseConfig.js'
import { initializeApp } from 'firebase/app';

import { // access to authentication features:
         getAuth, 
         // for logging out:
         signOut
} from "firebase/auth";
import { // access to Firestore features:
         getFirestore, 
} from "firebase/firestore";

// New for images:
import { // access to Firebase storage features (for files like images, video, etc.)
         getStorage, 
} from "firebase/storage";
import { NavigationContainer,useNavigation } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import EditSportForm from './components/EditProfile';
import Connect from './components/Connect.js';
import Notifications from './components/Notifications.js';
import UserProfile from './components/userProfile.js';
import MessageListScreen from './components/MessageList';
import OutgoingRequests from './components/OutgoingRequests';
// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);

// New for images:
const db = getFirestore(firebaseApp); // for storaging messages in Firestore

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons'; 

const Tab = createBottomTabNavigator();


const storage = getStorage(firebaseApp, 
    firebaseConfig.storageBucket) // for storaging images in Firebase storage

const firebaseProps = {auth, db, 
                       storage // New for images
}
                      
const Stack = createStackNavigator();




export default function App() {


  /***************************************************************************
   INITIALIZATION
   ***************************************************************************/
  // PseudoScreens

  // Default email and password (simplifies testing)
  const defaultEmail = 'fturbak@gmail.com'
  const defaultPassword = 'password'
  // const defaultEmail = '';
  // const defaultPassword = ''

  // const [pscreen, setPscreen] = useState("login");

   // Shared state for authentication 
   const [email, setEmail] = useState(defaultEmail); // Provide default email for testing
   console.log(email);
   const [password, setPassword] = useState(defaultPassword); // Provide default passwored for testing
   // const [email, setEmail] = useState(''); // Provide default email for testing
   // const [password, setPassword] = useState(''); // Provide default passwored for testing
   const [loggedInUser, setLoggedInUser] = useState(null);
   /** 
    * Function to log out the user. 
    */
   function logOut() {
     console.log('logOut'); 
     console.log(`logOut: emailOf(auth.currentUser)=${emailOf(auth.currentUser)}`);
     console.log(`logOut: emailOf(loggedInUser)=${emailOf(loggedInUser)}`);
     console.log(`logOut: setLoggedInUser(null)`);
     setLoggedInUser(null);
     console.log('logOut: signOut(auth)');
     signOut(auth); // Will eventually set auth.currentUser to null     
   }
   console.log("EMAIL",defaultEmail);
   const loginProps = { 
                       defaultEmail, defaultPassword, 
                       email, setEmail, 
                       password, setPassword, 
                       loggedInUser, setLoggedInUser, logOut
                      }



              
  const ProfileStack= () =>(
  <Stack.Navigator>
    <Stack.Screen
      name="Profile"
      component={Profile}
      initialParams={{  firebaseProps: firebaseProps,loggedInUser,setLoggedInUser }}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="EditProfile"
      component={EditSportForm}
      initialParams={{  firebaseProps: firebaseProps }}
    />
    <Stack.Screen
      name="UpdateSport"
      component={UpdateSport}
      initialParams={{  firebaseProps: firebaseProps }}
    />

    <Stack.Screen
      name="Register"
      component={Registration}
      initialParams={{  firebaseProps: firebaseProps }}
    />
    
    
  </Stack.Navigator>
);

const ChatStack=() => (
<Stack.Navigator>
  <Stack.Screen
    name="Message List"
    component={MessageListScreen}
    initialParams={{ firebaseProps: firebaseProps }}
    options={{ headerShown: false }}
  />


  <Stack.Screen
  name="Chat"
  component={ChatViewPScreen}
  initialParams={{ firebaseProps: firebaseProps }}
  options={{ headerShown: false }}
  />
  
</Stack.Navigator>
);

const NotificationStack =() => (
  <Stack.Navigator>
  <Stack.Screen
    name="Notifications"
    component={Notifications}
    initialParams={{ firebaseProps: firebaseProps }}
    options={{ headerShown: false }}
  />
  <Stack.Screen
    name="UserProfile"
    component={UserProfile}
    initialParams={{  firebaseProps: firebaseProps }}
    
  />

</Stack.Navigator>
)



const ConnectStack = () => (
  <Stack.Navigator initialRouteName="Connect">
  <Stack.Screen
    name="Notifications"
    component={Notifications}
    initialParams={{ firebaseProps: firebaseProps }}
    options={{ headerShown: false }}
  />
  

  <Stack.Screen name="Connect" component={Connect} initialParams={{  firebaseProps:firebaseProps }} />

  <Stack.Screen name="OutgoingRequests" component={OutgoingRequests} initialParams={{  firebaseProps:firebaseProps }} />

  <Stack.Screen
    name="UserProfile"
    component={UserProfile}
    initialParams={{  firebaseProps: firebaseProps }}
    
  />

</Stack.Navigator>

)

  

  return (
  
    <NavigationContainer>
      {loggedInUser===null ? (
        <Stack.Navigator
        initialRouteName="Login"
      >
      <Stack.Screen
            name="Login"
            component={SignInOutPScreen}
            initialParams={{firebaseProps:firebaseProps,defaultEmail,defaultPassword,loggedInUser,setLoggedInUser}} 
          />
      <Stack.Screen
        name="Register"
        component={Registration}
        initialParams={{auth:auth,firebaseProps:firebaseProps}} 
      />
      <Stack.Screen name="ProfileStack" component={ProfileStack} initialParams={{  firebaseProps:firebaseProps,loggedInUser,setLoggedInUser }} options={{
            
            
          }}/>

          </Stack.Navigator>
      ): (
        <Tab.Navigator 
        initialRouteName="ProfileStack"
        screenOptions={{
          tabBarActiveTintColor: 'blue', 
        }}>
          <Tab.Screen name="ProfileStack" component={ProfileStack} initialParams={{  firebaseProps:firebaseProps }} options={{
            tabBarLabel: 'Profile',
            tabBarIcon: ({ color, size }) => (
              <MaterialIcons name="person" color={color} size={size} />
            ),
          }}/>
        
        <Tab.Screen name="ConnectStack" component={ConnectStack} initialParams={{  firebaseProps:firebaseProps }} options={{
            tabBarLabel: 'Connect',
            tabBarIcon: ({ color, size }) => (
              <MaterialIcons name="people" color={color} size={size} />
            ),
          }}/>
        {/* <Tab.Screen name="NotificationsStack" component={NotificationStack} initialParams={{firebaseProps:firebaseProps }} options={{
            tabBarLabel: 'Notifications',
            tabBarIcon: ({ color, size }) => (
              <MaterialIcons name="notifications" color={color} size={size} />
            ),
          }}/> */}

        <Tab.Screen name="ChatStack" component={ChatStack} initialParams={{  firebaseProps:firebaseProps }} options={{
              tabBarLabel: 'Chat',
              tabBarIcon: ({ color, size }) => (
                <MaterialIcons name="message" color={color} size={size} />
              ),
            }}/>
        </Tab.Navigator>
      )}
      
    </NavigationContainer>
  );
}
