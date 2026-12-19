export type Exercise={id:string;exercise:string;sets:string;reps:string;rest:string;weight:string};
export type Workout={name:string;activity?:string;duration?:number;exercises:Exercise[]};
type Entry=[string,number,string,number];
function workout(name:string,activity:string,duration:number,rows:Entry[]):Workout{return {name,activity,duration,exercises:rows.map(([exercise,sets,reps,rest],i)=>({id:`exercise-${i+1}`,exercise,sets:String(sets),reps,rest:String(rest),weight:''}))}}
const yoga:Workout={name:'Yoga',exercises:[]};
export const programs:Record<string,Workout[]>={
 'fitness-2':[
 workout('Push A','StairMaster',45,[['Bench Press',4,'8-10',90],['Shoulder Press',4,'8-10',90],['Incline Press',4,'10-12',70],['Cable Lateral Raise',4,'12-15',70],['Rope Tricep Pushdown',4,'10-15',70],['Cable Crunch',4,'12-15',70]]),
 workout('Pull A','StairMaster',45,[['Lat Pulldown',4,'8-10',90],['Chest Supported Row',4,'8-10',90],['Reverse Fly',4,'12-15',70],['Incline Curl',4,'10-12',70],['Shrug',4,'10-15',70],['Cable Reverse Curl',4,'12-25',70]]),
 workout('Legs A','Elliptical & Bike',45,[['Leg Press',4,'8-12',90],['Deadlift',4,'8-10',90],['Leg Extension',4,'10-15',70],['Glute Bridge',4,'10-15',70],['Calf Raise',4,'12-15',70],['Cable Side Leg Raise',4,'12-15',70]]),
 workout('Push B','StairMaster',45,[['Incline Press',4,'8-10',90],['Shoulder Press',4,'8-10',90],['Cable Fly',4,'10-15',70],['Lateral Raise',4,'12-15',70],['Overhead Rope Extension',4,'10-15',70],['Reverse Crunch',4,'12-15',70]]),
 workout('Pull B','StairMaster',45,[['Chest Supported Row',4,'8-10',90],['Close Grip Lat Pulldown',4,'8-10',90],['Face Pull',4,'12-15',70],['Preacher Curl',4,'10-12',70],['Shrug',4,'10-15',70],['Hammer Curl',4,'10-12',70]]),
 workout('Legs B','Elliptical & Bike',45,[['High Squat',4,'8-12',90],['Glute Bridge',4,'8-12',90],['Glute Ham',4,'10-15',70],['Leg Extension',4,'12-15',70],['Calf Raise',4,'12-15',70],['Cable Side Leg Raise',4,'12-15',70]]),
 ...['Florida Push','Florida Pull','Florida Legs'].map(name => ({name, activity: 'Beach Run', exercises: []}))],
 'fitness-3':[
 workout('Push A','Steady Cardio',35,[['Incline Press',3,'8-12',90],['Leg Press',3,'10-12',90],['Shoulder Press',3,'8-12',90],['Cable Fly',2,'12-15',60],['Cable Lateral Raise',3,'12-15',60],['Rope Tricep Pushdown',2,'10-15',60],['Calf Raise',2,'10-15',60],['Bosu Ball Crunch',2,'10-15',60]]),
 workout('Pull A','Elliptical & Bike',35,[['Deadlift',3,'8-12',90],['Lat Pulldown',3,'8-12',90],['Chest Supported Row',3,'8-12',90],['Glute Bridge',2,'10-15',90],['Delt Fly',3,'12-15',60],['Incline Curl',2,'10-15',60],['Cable Crunch',2,'10-15',60],['Pull Up',2,'3-5',90]]),
 workout('Push B','Steady Cardio',35,[['High Squat',3,'8-12',90],['Bench Press',3,'8-12',90],['Single Arm Shoulder Press',2,'10-12',60],['Low to High Cable Fly',2,'12-15',60],['Lateral Raise',3,'12-15',60],['Overhead Tricep Extension',2,'10-15',60],['Calf Raise',2,'10-15',60],['Reverse Crunch',3,'8-12',90]]),
 workout('Pull B','Elliptical & Bike',35,[['Glute Ham',3,'10-15',90],['Neutral Grip Lat Pulldown',3,'8-12',90],['One Arm Row',3,'8-12',90],['Straight Leg Deadlift',2,'10-15',90],['Rear Delt Cable Fly',3,'12-15',60],['Hammer Curl',2,'10-15',60],['Knee Raise',2,'10-15',60],['Chin Up',2,'3-5',90]]),
 yoga],
 'fitness-5':[
 workout('Chest','Incline Walk',30,[['Incline Press',4,'8-12',90],['Bench Press',3,'8-12',90],['Cable Fly',3,'12-15',60],['Cable Lateral Raise',2,'10-15',60],['Lateral Raise',3,'12-20',60]]),
 workout('Back','Incline Walk',30,[['Lat Pulldown',4,'8-12',90],['Chest Supported Row',4,'8-12',90],['Pull Up',3,'4-6',90],['Reverse Fly',3,'12-20',60],['Reverse Crunch',3,'10-15',90]]),
 workout('Legs','Elliptical & Bike',35,[['Leg Press',4,'8-12',90],['Deadlift',3,'8-12',90],['Glute Bridge',3,'10-15',90],['Leg Extension',3,'10-15',75],['Calf Raise',3,'10-15',75]]),
 workout('Shoulders','Incline Walk',30,[['Shoulder Press',3,'8-12',90],['Incline Press',3,'8-12',90],['Cable Lateral Raise',4,'12-20',60],['Low to High Cable Fly',3,'12-15',60],['Rear Delt Cable Fly',2,'15-20',60]]),
 workout('Vanity Pump','HIIT',15,[['Cable Curl',3,'10-15',60],['Rope Tricep Pressdown',3,'10-15',60],['Incline Curl',3,'10-15',60],['Overhead Cable Extension',3,'10-15',60],['Straight Arm Cable Pulldown',3,'12-15',60],['Neutral Grip Pulldown',2,'12-15',60],['Cable Forearm Curl',2,'10-15',60],['Cable Crunch',3,'10-15',60],['Knee Raise',3,'10-15',90],['Pull Up',3,'4-6',90]]),
 yoga],
 'fitness-6':[
 workout('Chest','HIIT',20,[['Incline Press',4,'6-10',90],['Bench Press',3,'8-12',90],['Cable Fly',3,'10-15',60],['Cable Lateral Raise',4,'12-20',60],['Lateral Raise',2,'15-20',60],['Bosu Ball Crunch',3,'10-15',60]]),
 workout('Back','HIIT',20,[['Pull Up',4,'6-10',90],['Lat Pulldown',4,'8-12',90],['One Arm Row',4,'8-12',60],['Supine Grip Row',3,'10-15',60],['Rear Delt Fly',4,'12-20',60],['Reverse Crunch',3,'10-15',90]]),
 workout('Legs','Bike',20,[['High Squat',4,'8-12',90],['Deadlift',3,'8-12',90],['Glute Bridge',3,'8-12',90],['Leg Extension',3,'10-15',60],['Calf Raise',3,'10-15',60],['Leg Raise',3,'10-15',90]]),
 workout('Shoulders','HIIT',20,[['Shoulder Press',3,'8-12',90],['Incline Press',3,'8-12',90],['Cable Lateral Raise',4,'12-20',60],['Low to High Cable Fly',3,'10-15',60],['Rear Delt Fly',2,'15-20',60],['Cable Crunch',3,'10-15',60]]),
 workout('Arms','HIIT',20,[['Pull Up',4,'6-10',90],['EZ Bar Cable Curl',3,'10-15',60],['Overhead Tricep Extension',3,'10-15',60],['Hammer Curl',3,'12-15',60],['Rope Pushdown',3,'12-15',60],['Hammer Forearm Curl',2,'10-15',60]]),
 yoga]
};
