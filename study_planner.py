import math

def get_integer_input(prompt):
    """Helper function to get a valid integer input from the user."""
    while True:
        try:
            value = int(input(prompt))
            if value <= 0:
                print("Please enter a positive number.")
            else:
                return value
        except ValueError:
            print("Invalid input. Please enter a number.")

def get_difficulty_weight(difficulty):
    """Returns a numerical weight based on difficulty level."""
    difficulty = difficulty.lower().strip()
    if difficulty == 'high':
        return 3
    elif difficulty == 'medium':
        return 2
    elif difficulty == 'low':
        return 1
    else:
        return 2 # Default to medium if invalid

def main():
    print("--- AI Study Planner (Enhanced) ---")
    print("Welcome! Let's create a personalized study plan for you.\n")

    # 1. Get Inputs
    try:
        total_days = get_integer_input("Enter total number of days available for study: ")
        daily_hours = get_integer_input("Enter how many hours you can study daily: ")
        num_subjects = get_integer_input("Enter the number of subjects: ")
    except KeyboardInterrupt:
        print("\nExiting...")
        return

    subjects = []
    print("\nNow, let's list the subjects and their difficulty (High, Medium, Low).")
    for i in range(num_subjects):
        name = input(f"Enter name of Subject {i+1}: ").strip()
        while True:
            diff = input(f"Enter difficulty for {name} (High/Medium/Low): ").strip().capitalize()
            if diff in ['High', 'Medium', 'Low']:
                break
            print("Invalid difficulty. Please choose High, Medium, or Low.")
            
        weight = get_difficulty_weight(diff)
        subjects.append({'name': name, 'difficulty': diff, 'weight': weight})

    # 2. Logic: Reserve days for revision
    # Rule: If total days > 5, 2 days revision, else 1 day
    revision_days = 2 if total_days > 5 else 1
    study_days = total_days - revision_days
    
    if study_days <= 0:
        print("\nError: Not enough days to study and revise! Increase total days.")
        return

    total_study_hours = study_days * daily_hours
    print(f"\nTotal Study Hours Available (excluding {revision_days} revision days): {total_study_hours} hours")

    # 3. Logic: Prioritize and Allocate Hours
    # Sort subjects: High (3) -> Medium (2) -> Low (1)
    # This ensures High difficulty subjects come first in the schedule
    subjects.sort(key=lambda x: x['weight'], reverse=True)

    total_weight = sum(s['weight'] for s in subjects)
    
    # Calculate target hours for each subject with safe distribution to avoid float drift
    allocated_hours = 0
    for subject in subjects:
        # Formula: (Subject Weight / Total Weight) * Total Available Hours
        share = (subject['weight'] / total_weight) * total_study_hours
        subject['hours_assigned'] = round(share, 1) # Round for readability
        allocated_hours += subject['hours_assigned']

    # Fix Rounding Issues: Add difference to the first (High Priority) subject
    diff = round(total_study_hours - allocated_hours, 1)
    if diff != 0:
        subjects[0]['hours_assigned'] += diff
        # Ensure we don't drop below 0 (unlikely but safe)
        if subjects[0]['hours_assigned'] < 0: 
            subjects[0]['hours_assigned'] = 0

    # Initialize counter for tracking progress
    for s in subjects:
        s['hours_remaining'] = s['hours_assigned']

    print("\n--- Hours Allocation (Weighted) ---")
    for s in subjects:
        print(f"{s['name']}: {s['hours_assigned']:.1f} hours ({s['difficulty']} Priority)")

    # 4. Generate Day-wise Plan (Sequential Filling)
    print("\n--- Your Personalized Study Plan ---")
    
    current_subject_idx = 0
    
    for day in range(1, study_days + 1):
        print(f"\nDay {day}:")
        hours_filled_today = 0
        day_schedule = [] # List to store what to study today
        
        # Fill the day with subjects
        while hours_filled_today < daily_hours:
            if current_subject_idx >= len(subjects):
                # All subjects completed early
                print("  - Revision / Practice (Syllabus completed!)")
                break
                
            subject = subjects[current_subject_idx]
            
            if subject['hours_remaining'] <= 0.05: # Float tolerance
                current_subject_idx += 1
                continue
            
            # Determine time slot for this subject
            # We take whatever is needed, or whatever fits in the day
            time_needed = subject['hours_remaining']
            mapbox_space = daily_hours - hours_filled_today
            
            slot = min(time_needed, mapbox_space)
            
            # Update
            subject['hours_remaining'] -= slot
            hours_filled_today += slot
            day_schedule.append((subject['name'], slot))
            
            # If subject finished, move to next
            if subject['hours_remaining'] <= 0.05:
                current_subject_idx += 1
        
        # Analyze Day for Readability
        if day_schedule:
            # The "Priority" subject is the one we spent the most time on today
            # Since we fill sequentially, it's usually the first one in the list for this day
            priority_subject = max(day_schedule, key=lambda x: x[1])[0]
            print(f"** Priority Subject: {priority_subject} **")
            
            for name, time in day_schedule:
                print(f"  - Study {name} for {time:.1f} hours")
                
            # Check for free time
            if daily_hours - hours_filled_today > 0.1:
                print(f"  - Revision / Light Reading (Free time: {daily_hours - hours_filled_today:.1f} hours)")
        elif hours_filled_today == 0 and current_subject_idx >= len(subjects):
             pass # Already printed Syllabus completed

    # 5. Revision Days
    print("\n--- Revision Phase ---")
    for day in range(study_days + 1, total_days + 1):
        print(f"\nDay {day} (Revision):")
        print(f"  - Focus on High Difficulty subjects: {', '.join([s['name'] for s in subjects if s['difficulty'] == 'High'])}")
        print("  - Solve previous year questions / Mock Tests")

    # 6. Final Summary
    print("\n--- Final Plan Summary ---")
    print(f"{'Subject':<20} | {'Difficulty':<10} | {'Total Hours'}")
    print("-" * 50)
    for s in subjects:
        print(f"{s['name']:<20} | {s['difficulty']:<10} | {s['hours_assigned']:.1f}h")
    print("-" * 50)
    print("Plan generated successfully! Happy Studying!")

if __name__ == "__main__":
    main()
