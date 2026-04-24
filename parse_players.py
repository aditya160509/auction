import json
import re

def parse_players(file_path):
    with open(file_path, 'r') as f:
        lines = [line.strip() for line in f.readlines() if line.strip()]
    
    players = []
    i = 0
    while i < len(lines):
        # A new player starts with 2 capital letters (usually)
        # But some names might also be 2 capital letters.
        # Let's assume a player block is at least 5 lines.
        # Check if lines[i] is initials (all caps, length 2)
        if i + 4 < len(lines) and len(lines[i]) == 2 and lines[i].isupper():
            player = {
                "id": str(len(players) + 1),
                "initials": lines[i],
                "name": lines[i+1],
                "role": lines[i+2],
                "team": lines[i+3],
                "basePrice": 2500000, # 25 Lakhs
                "status": "Available"
            }
            players.append(player)
            # Find next player initials
            i += 4
            while i < len(lines):
                if len(lines[i]) == 2 and lines[i].isupper() and i+1 < len(lines) and not lines[i+1].startswith("Current bid"):
                    break
                i += 1
        else:
            i += 1
            
    return players

players = parse_players('players.md')
with open('players.json', 'w') as f:
    json.dump(players, f, indent=2)

print(f"Parsed {len(players)} players.")
