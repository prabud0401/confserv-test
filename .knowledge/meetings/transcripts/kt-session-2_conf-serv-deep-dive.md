# KT Session 2 — Conf Serv Deep Dive (2026-02-23)

**Source:** `Conf Serv KT-20260223_223239-Meeting Recording.vtt`  
**Speakers:** Abdullah Maqsood, Sheedh Mashood, Unknown  
**Duration:** 00:03 - 15:21  
**Segments:** 83 (merged from consecutive same-speaker lines)

---

### Abdullah Maqsood [00:03]

Named Highgate the they have multiple hotels under them and we are doing multiple projects with them. One of the main project we are doing with them is High Highgate Sales Automation project. So that's a different one. Maybe if we onboard you onto it as well. We will give you Katie for that as well, but just to give you a bit of context, that project is related to the request for bookings and then the whole process which takes place after that so. What happens is in that project we receive an e-mail from the client for like if they want to stay for three days in any of the hotels and then we send

### Unknown [00:51]

Yeah.

### Abdullah Maqsood [00:55]

that request with some reports to the Dorm. Dorm is basically. Director of Revenue Management, they quote some rates for it. Then we send back the proposal for that stay to the salesperson with the rates and everything and then they forward it to the client. And if everything is OK, they also have the option on the portal to click booking, create booking and then the booking is automatically created using API and automation on the ERP portal and they use Salesforce for that.

### Sheedh Mashood [01:37]

OK.

### Abdullah Maqsood [01:38]

OK, so that's the other project. So how that project is linked to this one is other than room bookings. Sometimes clients also ask for an event booking, right? Maybe to host a dinner or host a breakfast for a company,

### Sheedh Mashood [01:53]

In.

### Abdullah Maqsood [01:57]

something like that. So this project is for that. So what happens is the first part where for example client comes to the salesperson, they tell them that we want to book an event from X to Y date for certain people. And we need to book it for breakfast or dinner or whatever it is, right?

### Sheedh Mashood [02:22]

Yeah.

### Abdullah Maqsood [02:22]

And then what salesperson does is they tell them all the information. There is a back and forth and they enter all the information. Into Delphi which is basically uh, let me show it to you as well. Nelfy is a portal which is not a portal, an ERP system or not even an ERP system. It's a CRM type of a system. Which is built on top of Salesforce. So it's like this.

### Sheedh Mashood [03:03]

Oh.

### Abdullah Maqsood [03:04]

Right, it's Delphi, but it's built on top of Salesforce. So that's why we can use Salesforce APIs to do everything that we can do here through AI or UI. OK, so far so good.

### Sheedh Mashood [03:25]

Yeah, so.

### Abdullah Maqsood [03:28]

OK, so once they enter the first information which is required from the client, then the next step is we will have to get that information that the salesperson has entered into Delphi using API. Right. And we will have to load it into our

### Sheedh Mashood [03:46]

OK.

### Abdullah Maqsood [03:48]

portal. So once that contract is signed, then all of the work now will be done on our portal. And what what the flow will be that the salesperson will set a date and some rules for an e-mail which will be sent out to the client with a link. So once they have done this they can they will have a pattern on the portal to trigger the e-mail. To the client with a link and when the client will click that link, it will redirect them to the portal. So first of all that we need to do is we need to check whether the link is valid or is it expired. If it's expired, the client should not be able to access it. If it's still valid, then they will be redirected to a page where first they will see the details which they have confirmed and agreed before and then they will have an option to. Fill in some of the sections. Once I show you the screen you will understand it better. But for now just understand that there is some information that the client needs to fill and they have two options for that either they can. Enter all the information through a form or what they can do is they can upload their document and our AI will extract all the relevant information from that document and fill in the fields of the form. OK.

### Sheedh Mashood [05:27]

OK.

### Abdullah Maqsood [05:27]

And once they have done this, then these are small steps that we will check if the if any data is missing. If it's missing we will show it to them and then we will basically generate a mock BEO for them. To see whether all the information that they have entered is correct or not. If they want to change, they will have the option to change it. If everything looks fine to them, they will just submit it to the hotel for review and then. There will be other side of the portal where the salesperson will be able to see the progress of the contract and if it has been submitted by the client then they will review it internally and. After they've reviewed it, they can approve it and once they've approved it then they have the option to update everything in Delphi. So all of this will be done using API.

### Sheedh Mashood [06:34]

So the salesperson will be using our portal.

### Abdullah Maqsood [06:38]

Yes, they will be using our portal.

### Sheedh Mashood [06:43]

OK. I mean, Verify is Salesforce, right?

### Abdullah Maqsood [06:46]

Yeah, Delphi is, yeah, just just referred to as as Delphi, not Swisforce. Otherwise you're gonna get confused.

### Sheedh Mashood [06:55]

OK.

### Abdullah Maqsood [06:57]

Delphi is a separate thing and our portal is a separate thing. I will show it to you. The flow is pretty much clear, right?

### Sheedh Mashood [07:03]

OK.

### Abdullah Maqsood [07:05]

I know it will be confusing for you right now, but once you take a look at the screens and take a look at the flow again. It will become more clear to you.

### Sheedh Mashood [07:15]

Yeah.

### Abdullah Maqsood [07:17]

OK, let me show you the screens because then it will be better for you. You are a front end guy, I understand. OK, so this is the client flow alright.

### Sheedh Mashood [07:25]

OK. And.

### Abdullah Maqsood [07:33]

So you remember the point where the client will receive a link to the portal right from the flow? Yeah, so after they click that link,

### Sheedh Mashood [07:39]

Yeah.

### Abdullah Maqsood [07:42]

they will land over here. On this page, So what they will have here is on top on the left they will have three or four or how many events like they have agreed. They will have the list of all the events on the left and then on the right. They will have this information about event which they had agreed upon before and this information would be in Delphi already.

### Sheedh Mashood [08:11]

OK.

### Abdullah Maqsood [08:12]

So we will be pulling this information from Delphi to our portal using Salesforce APIs. OK.

### Sheedh Mashood [08:20]

Yes.

### Abdullah Maqsood [08:23]

And so this is the first step. Then once they have reviewed everything, then this is the second step. Over here they have the two options as I mentioned before. Either they can fill out a form or they can upload an agenda. If they want to fill out a form, they will have these four sections. They can select multiple options from the drop down and if they want to enter any note they can just enter it here. If they go with the upload option they will have this kind of a screen. They can upload their document and.

### Sheedh Mashood [08:54]

OK.

### Abdullah Maqsood [08:57]

Then the information will be extracted and will be shown to them prefilled in this form. If we are not able to get any information, we will highlight it in red and show it to them that this needs to be filled before you can continue.

### Sheedh Mashood [09:15]

OK.

### Abdullah Maqsood [09:16]

And once they've entered the information, uh. They will see this kind of a screen where they can review all of the details that they have entered for the event overview and the event details that they just

### Sheedh Mashood [09:31]

OK.

### Abdullah Maqsood [09:32]

entered in the previous step. And then lastly, this is just a normal preview. Over here we will have a. Preview in a certain format. Uh, let me one second. Let me see if I have that open. Yes. You see this format. This is the standard format for BEU,

### Sheedh Mashood [09:56]

Yeah.

### Abdullah Maqsood [09:58]

so we will need to have kind of a PDF here.

### Sheedh Mashood [09:59]

OK.

### Abdullah Maqsood [10:03]

Uh, which they are able to scroll and do everything and the format should be like this.

### Sheedh Mashood [10:12]

OK, so the word in the screen is just dummy data.

### Abdullah Maqsood [10:16]

Yes, it's uh dummy format for now.

### Sheedh Mashood [10:17]

OK.

### Abdullah Maqsood [10:20]

And then they will have the option to either preview and print it or they can just submit it to the hotel for review. So here the client flow is finished. Once they have submitted now they will wait for the approval from hotel. So then for the hotel side. They will have this list on the dashboard of all the contracts based on the status. If it's pending review, it will show here if they click approved. These are tabs basically.

### Sheedh Mashood [10:54]

Thank you.

### Abdullah Maqsood [10:55]

And they will see relevant contracts under relevant tabs and they have the option to either send a reminder e-mail or view this contract. So the screens are pretty much the same for hotel side as well. We just have some extra options there. Like they can send a reminder or if it's the very first time they can send an e-mail with the link to this contract to the client and then in the second screen

### Sheedh Mashood [11:23]

Mm.

### Abdullah Maqsood [11:27]

we have this functionality for them like if the client has. Requested any change in any of the fields. They can either accept it, reject it, or they can write a note over here for this and it should be reflected on the client side.

### Sheedh Mashood [11:49]

Uh, this is this is only salesperson who can do it on to show what? Yeah, OK.

### Abdullah Maqsood [11:53]

Yeah, yeah, this controls should only display for the salesperson. And. Then this is again the same screen. They will have a review of what they have either rejected, accepted and other things and then lastly they can just. Uh, approve this contract and submit it to Delphi.

### Sheedh Mashood [12:24]

OK.

### Abdullah Maqsood [12:26]

Uh. I hope it's like at least 5060% clear to you right now,

### Sheedh Mashood [12:32]

Yeah, I get to understand.

### Abdullah Maqsood [12:35]

because it it it isn't as simple as it looks right now,

### Sheedh Mashood [12:35]

Yeah, it's.

### Abdullah Maqsood [12:42]

because once we go into the. API stuff and other things. It will become a bit of complex and also one thing that we need to keep in mind is for this project we need to have logs for every click on the portal. Right, because we don't want salesperson to say I did not make this change. We don't want the client to say I did not make this change, right? So whenever there is a change in any of

### Sheedh Mashood [13:12]

Mm.

### Abdullah Maqsood [13:15]

the fields, we should have a log in our database to verify who did the change at what time. And everything right? That is something.

### Sheedh Mashood [13:25]

So for every single field.

### Abdullah Maqsood [13:27]

Uh, yes, probably every single thing.

### Sheedh Mashood [13:34]

It's a I will take quite a lot of stored examples.

### Abdullah Maqsood [13:38]

Yes, we have to somehow think how we will do this because. This will be the first time we we will be doing like this much logging in a project

### Sheedh Mashood [13:53]

OK.

### Abdullah Maqsood [13:53]

because in our sales project we did not do this logging and then we ran into some issues later on.

### Sheedh Mashood [14:00]

Um.

### Abdullah Maqsood [14:01]

So it's better to do it from the start in this project. So just go through the recording and the flow again. If you have any questions, just let me know. I will also do one thing.

### Sheedh Mashood [14:16]

Yeah.

### Abdullah Maqsood [14:18]

I will push the code. It's in a different repo. Uh.

### Sheedh Mashood [14:23]

Yeah.

### Abdullah Maqsood [14:26]

But since the portal which is being used for the sales project and this project is going to be the same.

### Sheedh Mashood [14:32]

OK, so it's gonna be consistent.

### Abdullah Maqsood [14:37]

Yeah, so. I will tell you which branch I will push my code in, but uh.

### Sheedh Mashood [14:41]

Yeah.

### Abdullah Maqsood [14:44]

Whenever you are like. Whenever you are making any changes, we have some rules. Not everyone follows it right now, but you should follow it. The thing is whenever you are working on a feature,

### Sheedh Mashood [14:59]

Yeah.

### Abdullah Maqsood [15:02]

name the branch as FEAT slash and then the feature name. And then create a pull request. Never merge anything or never push anything on the dev branch directly.

### Sheedh Mashood [15:15]

Yeah.

### Abdullah Maqsood [15:17]

OK, when we start working, I will let you know all the details.
