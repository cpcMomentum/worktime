<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use PHPUnit\Framework\TestCase;

class PdfEngineGuardTest extends TestCase {

    public function testPdfCodeNeverUsesCallsThatLoadFilesOrUrls(): void {
        $root = dirname(__DIR__, 3) . '/lib';
        $files = array_merge([$root . '/Service/PdfService.php'], glob($root . '/Pdf/*.php') ?: []);
        $this->assertGreaterThan(2, count($files));

        $found = [];
        foreach ($files as $file) {
            $code = (string)file_get_contents($file);
            if (preg_match_all('/(?:->|::)\s*(Image\w*|writeHTML\w*|Link|addHtmlLink|setHeaderData|Annotation|addTTFfont|setSignature)\s*\(/i', $code, $m)) {
                $found[] = basename($file) . ': ' . implode(', ', array_unique($m[1]));
            }
        }

        $this->assertSame([], $found);
    }
}
