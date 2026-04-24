import json
import re

def parse_currency(val):
    val = val.replace('₹', '').replace(' left', '').strip()
    if not val: return 0
    try:
        if 'Cr' in val:
             return int(float(val.replace('Cr', '').strip()) * 10000000)
        if 'L' in val:
             return int(float(val.replace('L', '').strip()) * 100000)
        return int(float(val) * 10000000) # Default to Cr if not specified but has decimals usually
    except:
        return 0

def parse_points(val):
    return int(val.replace('pts', '').replace(' p', '').strip())

def run():
    with open('team players list.md', 'r') as f:
        content = f.read()
    
    teams = []
    # Find all team sections
    # They start with a team name and then "X players"
    team_sections = re.findall(r'(?:^|\n)(?!\d+ players)(.*?)\n(\d+) players.*?\n\|.*?\n(₹.*?)\n\|.*?\n(₹.*?)\n(\d+ pts)\n(.*?)(?=\n#\d+\n|\n\n|$)', content, re.DOTALL)
    
    # Actually, let's use a simpler approach. 
    # Split by the rank markers if they exist
    blocks = re.split(r'\n#\d+\n', content)
    if len(blocks) == 1:
        blocks = content.split('\n\n')

    for block in blocks:
        lines = [l.strip() for l in block.split('\n') if l.strip()]
        if not lines: continue
        
        # Check if first line is a rank, if so skip it
        start_idx = 0
        if lines[0].startswith('#'): start_idx = 1
        
        if start_idx >= len(lines): continue
        
        team_name = lines[start_idx]
        if "players" in team_name: continue # Safety check
        
        team = {
            "id": str(len(teams) + 1),
            "name": team_name,
            "players": [],
            "budget": 0,
            "points": 0
        }
        
        # Look for budget and points in the header part
        found_header = False
        for j in range(start_idx + 1, min(start_idx + 10, len(lines))):
            if "left" in lines[j] or "Cr" in lines[j] or "L" in lines[j]:
                team["budget"] = parse_currency(lines[j])
            if "pts" in lines[j]:
                team["points"] = parse_points(lines[j])
                found_header = True
                header_end = j + 1
                break
        
        if not found_header: continue

        # Parse players
        curr = header_end
        while curr + 3 < len(lines):
            if "Released players" in lines[curr]: break
            
            p_name = lines[curr]
            p_role = lines[curr+1]
            p_pts = parse_points(lines[curr+2])
            p_prc = parse_currency(lines[curr+3])
            
            team["players"].append({
                "name": p_name,
                "role": p_role,
                "points": p_pts,
                "price": p_prc
            })
            curr += 4
        
        teams.append(team)
    
    with open('src/data/teams.json', 'w') as f:
        json.dump(teams, f, indent=2)
    print(f"Parsed {len(teams)} teams.")

run()
