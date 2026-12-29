import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import { useSettingsStore } from "@store/settings";

export default function SkillLevelSelect() {
  const skillLevel = useSettingsStore((state) => state.skillLevel);
  const setSkillLevel = useSettingsStore((state) => state.setSkillLevel);

  return (
    <FormControl className="bg-grey-dark">
      <InputLabel id="skill-level-select-label">Skill Level</InputLabel>
      <Select
        labelId="skill-level-select-label"
        value={skillLevel}
        label="Skill Level"
        onChange={(e) => setSkillLevel(Number(e.target.value))}
      >
        {Array.from({ length: 15 }, (_, i) => (
          <MenuItem key={i} value={i}>
            Lv. {i + 1}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
