# Quick Start Guide - Settings Dashboard

## 🚀 How to Use the Settings Dashboard

### Step 1: Start the Application

**Backend (Terminal 1):**
```powershell
cd "d:\VIVEHA LAPTOP\Drive D\workspace\buddysignnew\viv\backend"
python app.py
```
Backend will run on: http://localhost:5000

**Frontend (Terminal 2):**
```powershell
cd "d:\VIVEHA LAPTOP\Drive D\workspace\buddysignnew\viv\frontend"
npm start
```
Frontend will run on: http://localhost:4028

### Step 2: Create Account (First Time)

1. Open http://localhost:4028
2. Click "Sign Up" or navigate to Sign-In page
3. Fill in:
   - **First Name:** John
   - **Last Name:** Doe
   - **Email:** john.doe@example.com
   - **Password:** MyPassword123!
4. Click "Sign Up"
5. Account created in Firebase Parents collection ✅

### Step 3: Login

1. Use the same credentials:
   - **Email:** john.doe@example.com
   - **Password:** MyPassword123!
2. Click "Login"
3. You're now logged in! 🎉

### Step 4: Access Settings Dashboard

1. Navigate to "Settings Hub" from menu
2. You'll see a password verification screen
3. Enter your password: **MyPassword123!**
4. Click "Access Settings"
5. Settings dashboard unlocked! 🔓

### Step 5: View Your Profile

1. Click **"Profile Settings"** card
2. You'll see:
   - **First Name:** John
   - **Last Name:** Doe
   - **Email:** john.doe@example.com
   - **Join Date:** Today's date
3. All data loaded from Firebase! ✅

### Step 6: Add Your First Child

1. Click **"Add New Child"** card
2. **Step 1 - Basic Information:**
   - Child Name: Emma
   - Age: 7
   - Date of Birth: 2018-05-15
   - Grade Level: Grade 2
   - Click "Next"

3. **Step 2 - Preferences:**
   - Favorite Color: Pink
   - Interests: Reading, Drawing
   - Learning Needs: Visual learner
   - Click "Create Profile"

4. Success! Emma is now in Firebase Children subcollection ✅

### Step 7: View Children List

1. Click **"Children List"** card
2. You'll see Emma's card with:
   - Name and Avatar
   - Age and Grade
   - Date Added
   - Progress stats (when available)
3. Each child has action buttons:
   - **Set as Active** - Makes this child the active user
   - **Edit** - Update child details
   - **Delete** - Remove child profile

### Step 8: Set Active Child

1. In Children List, find Emma
2. Click **"Set as Active"** button
3. Confirmation: "Emma is now the active child"
4. Emma's ID saved to parent's activeChildId in Firebase ✅
5. All lessons and activities will now track under Emma

### Step 9: Add More Children

Repeat Step 6 for additional children:
- Alex, Age 5, Kindergarten
- Maya, Age 9, Grade 4
- etc.

### Step 10: Manage Children

**Delete a Child:**
1. Children List → Find child
2. Click delete icon 🗑️
3. Confirm deletion
4. Child removed from Firebase ✅

**Update Controls:**
1. Children List → Find child
2. Click "Manage Controls"
3. Set time limits, difficulty, etc.
4. Changes saved to Firebase ✅

## 📊 Data Flow

```
Sign Up → Parents Collection (Firebase)
  ↓
Login → JWT Token → Access Dashboard
  ↓
Settings → Verify Password → Access Granted
  ↓
Add Child → Children Subcollection (Firebase)
  ↓
Child Progress → Progress Subcollection (Firebase)
  ↓
Rewards → Rewards Subcollection (Firebase)
```

## 🔐 Security Features

- **Password Protected:** Settings require password re-entry
- **JWT Authentication:** All API calls use secure tokens
- **Session Management:** Login persists until logout
- **Firestore Security:** Data encrypted and secured

## 🎯 What's Connected to Firebase

✅ **Parent Account:**
- First Name, Last Name
- Email, Password (hashed)
- Created At, Last Login
- Active Child ID

✅ **Children Profiles:**
- Name, Age, Date of Birth
- Grade Level, Favorite Color
- Interests, Learning Needs
- Progress tracking
- Rewards tracking

✅ **Settings Dashboard:**
- Profile viewing
- Child management
- Adding/Editing/Deleting children
- Setting active child
- All CRUD operations

## 🐛 Troubleshooting

**Issue:** Can't login to settings
- **Solution:** Make sure you're using the SAME password as your sign-in

**Issue:** Children list is empty
- **Solution:** Add a child first using "Add New Child"

**Issue:** "Network Error"
- **Solution:** Make sure backend is running on port 5000

**Issue:** Changes not saving
- **Solution:** Check browser console for errors, verify Firebase connection

## 📱 Browser Access

Open: http://localhost:4028

Navigate to:
- Home → Sign In/Sign Up
- Settings Hub → Enter Password → Access Dashboard
- Profile Settings → View/Edit Profile
- Children List → Manage Children
- Add New Child → Create Child Profile

## ✅ Verification Checklist

After following the steps, verify:
- [ ] Account created in Firebase Console → Parents collection
- [ ] Parent document has firstName, lastName, email
- [ ] Login works with correct credentials
- [ ] Settings dashboard asks for password
- [ ] Profile shows correct parent information
- [ ] Child created in Firebase → Parents → Children subcollection
- [ ] Children list displays all added children
- [ ] Set active child updates Firebase activeChildId
- [ ] Delete child removes from Firebase

## 🎉 You're All Set!

Your Settings Dashboard is now fully integrated with Firebase. All parent and children data is persisted in Firestore with the proper collection structure (Parents → Children → Progress/Rewards).

Enjoy managing your children's learning journey! 📚✨
